import { Intro, IndexRows, pageMeta } from "@/components/Research";

const lead = "The design would need to account for people, equipment and changing surroundings. The safeguards below are proposals. Their effectiveness and compliance remain unverified.";
export const metadata = pageMeta("safety", "Safety", lead);

export default function SafetyPage() {
  return (
    <article className="mg-wrap mg-paper">
      <Intro label="Safety" title={<>What if the <em>link fails?</em></>} lead={lead} />
      <IndexRows href="/roadmap" next="See the proposed test sequence" rows={[
        [
          "Outside the path",
          "A directed link could still produce fields beyond the intended receiver. Reflections and obstructions belong in the evaluation.",
          "Evidence needed",
          "Field maps across representative layouts, including uncertainty.",
        ],
        [
          "Loss of sensing",
          "The proposed controller would monitor occupancy and receiver feedback. Missing or stale readings could hide a change.",
          "Evidence needed",
          "A documented response to blind spots, delayed data and sensor loss.",
        ],
        [
          "Shutdown",
          "An independent interlock could interrupt transmission if control fails. Its response time is an open question.",
          "Evidence needed",
          "Fault records that show residual output and time to shut down.",
        ],
        [
          "Independent review",
          "Reviewers would need a defined configuration, operating environment and applicable exposure criteria before assessing compliance.",
          "Current status",
          "No certification or authorization is claimed.",
        ],
      ]} />
    </article>
  );
}
