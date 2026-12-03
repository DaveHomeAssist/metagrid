/* T4: reading memory (src/lib/intent.ts).
 * Loads the TypeScript module directly (Node 22.18+ strips types) against an
 * in-memory localStorage, then checks recording, inference thresholds, the
 * contact draft, retention, privacy limits and the opt out.
 */
const path = require("path");
const { pathToFileURL } = require("url");

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};

let fail = 0;
const ok = (c, m) => (c ? console.log("  ok  " + m) : (fail++, console.error("  FAIL " + m)));
const DAY = 86_400_000;

(async () => {
  const I = await import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "intent.ts")).href);
  const reset = () => { mem.clear(); I.refreshContactSnapshot(); };
  const read = (seconds, now = Date.now()) => {
    for (const [page, s] of Object.entries(seconds)) {
      I.recordVisit(page, now);
      I.addActiveSeconds(page, s, now);
    }
  };

  // Path handling
  ok(I.normalizePath("/roadmap/") === "/roadmap", "trailing slash normalizes");
  ok(I.normalizePath("/") === "/", "root stays root");
  ok(I.normalizePath("/faq/?q=1#x") === "/faq", "query and hash dropped");
  ok(I.normalizePath("/tools/basement-planner.html") === null, "untracked paths ignored");

  // Empty and corrupt storage
  reset();
  ok(I.isRemembering() === true, "memory defaults on");
  ok(I.inferAudience() === null, "no reading, no suggestion");
  mem.set(I.READING_KEY, "{not json");
  mem.set(I.DRAFT_KEY, '{"v":1,"type":"hacker","message":"x","saved":1}');
  ok(Object.keys(I.readPages()).length === 0, "corrupt reading store reads as empty");
  ok(I.loadDraft() === null, "draft with unknown type rejected");

  // Recording only tracked pages
  reset();
  I.recordVisit("/secret/admin");
  I.addActiveSeconds("/secret/admin", 99);
  ok(!mem.has(I.READING_KEY), "untracked path writes nothing");
  read({ "/roadmap/": 30 });
  const stored = mem.get(I.READING_KEY);
  ok(/"\/roadmap"/.test(stored) && !/secret/.test(stored), "tracked page stored by normalized path");
  I.addActiveSeconds("/roadmap", 99_999);
  ok(I.readPages()["/roadmap"].seconds === 3600, "active seconds capped at an hour");

  // Inference thresholds
  reset();
  read({ "/roadmap": 20 });
  ok(I.inferAudience() === null, "20 s of roadmap is too little to suggest");
  reset();
  read({ "/roadmap": 120, "/team": 60 });
  const inv = I.inferAudience();
  ok(inv && inv.audience === "investor", "roadmap and team suggest investor");
  ok(inv && inv.pages.join(",") === "Roadmap,Team", "reason names the strongest pages");
  reset();
  read({ "/technology": 150, "/safety": 90, "/roadmap": 40 });
  const res = I.inferAudience();
  ok(res && res.audience === "researcher" && res.pages[0] === "Technology", "technology and safety suggest researcher");
  reset();
  read({ "/technology": 100, "/roadmap": 100 });
  ok(I.inferAudience() === null, "an even split suggests nothing");
  reset();
  read({ "/roadmap": 3000, "/technology": 240, "/safety": 240 });
  const capped = I.inferAudience();
  ok(capped && capped.audience === "researcher", "one long read is capped and cannot outvote two pages");

  // Retention
  reset();
  const old = Date.now() - 31 * DAY;
  read({ "/roadmap": 200 }, old);
  ok(I.inferAudience() === null, "reading older than 30 days expires");
  I.saveDraft("press", "old note", old);
  ok(I.loadDraft() === null, "draft older than 30 days expires");

  // Draft
  reset();
  I.saveDraft("researcher", "I work on metasurfaces at a university lab.");
  const d = I.loadDraft();
  ok(d && d.type === "researcher" && d.message.startsWith("I work"), "draft round trips type and message");
  ok(!/@|name|email/i.test(mem.get(I.DRAFT_KEY).replace(/"message":"[^"]*"/, "")), "draft stores no name or email fields");
  I.saveDraft("researcher", "   ");
  ok(!mem.has(I.DRAFT_KEY), "blank message clears the draft");
  I.saveDraft("other", "x".repeat(9000));
  ok(I.loadDraft().message.length === 5000, "draft message capped at the form's 5000 characters");

  // Snapshot holds steady until refreshed
  reset();
  read({ "/roadmap": 200 });
  const s1 = I.contactSnapshot();
  read({ "/technology": 900, "/safety": 900 });
  ok(I.contactSnapshot() === s1 && s1.suggestion.audience === "investor", "snapshot does not change mid visit");
  I.refreshContactSnapshot();
  ok(I.contactSnapshot().suggestion.audience === "researcher", "refresh picks up new reading");

  // Opt out and clear
  reset();
  read({ "/roadmap": 200 });
  I.saveDraft("investor", "Interested in the pre-seed round.");
  I.setRemember(false);
  ok(!mem.has(I.READING_KEY) && !mem.has(I.DRAFT_KEY), "turning memory off deletes reading and draft");
  ok(I.isRemembering() === false, "preference persists as off");
  read({ "/technology": 300 });
  I.saveDraft("press", "should not save");
  ok(!mem.has(I.READING_KEY) && !mem.has(I.DRAFT_KEY), "nothing recorded while off");
  ok(I.contactSnapshot() === I.EMPTY_CONTACT_SNAPSHOT, "snapshot empty while off");
  I.setRemember(true);
  read({ "/technology": 300 });
  ok(mem.has(I.READING_KEY), "recording resumes when turned back on");
  I.clearAll();
  ok(!mem.has(I.READING_KEY) && I.isRemembering(), "clear deletes history but keeps memory on");

  ok(I.memoryAvailable() === true, "storage reported available");

  // Blocked storage
  const real = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  let threw = false;
  try {
    I.refreshContactSnapshot();
    I.recordVisit("/roadmap");
    I.saveDraft("investor", "hi");
    I.contactSnapshot();
    I.setRemember(false);
  } catch {
    threw = true;
  }
  ok(!threw, "blocked storage never throws");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: real });

  console.log(fail ? `\nT4 intent: ${fail} FAILED` : "\nT4 intent: ALL PASSED");
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("T4 crashed:", e);
  process.exit(1);
});
