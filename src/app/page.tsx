import Link from "next/link";
import { Intro, LinkStudy } from "@/components/Research";

export default function Home() {
  return (
    <article className="mg-wrap mg-paper">
      <div className="mg-split">
        <Intro label="Metagrid / Research" title={<>Wireless power for the <em>last mile.</em></>}
          lead="Could a directed wireless link carry power across the final gap between a grid connection and a remote AI data center?">
          <div className="mg-actions">
            <Link className="mg-action" href="/technology">Explore the design <span aria-hidden="true">→</span></Link>
            <Link href="/contact">Contact the team</Link>
          </div>
        </Intro>
        <LinkStudy />
      </div>
      <div className="mg-rows">
        <section className="mg-row" id="whynow">
          <h2><span aria-hidden="true">01 /</span>Why the last mile?</h2>
          <p>A site can be close to a power source yet difficult to reach by cable. Metagrid asks whether a wireless segment could make sense at such a site.</p>
          <p className="mg-note"><strong>Reference case</strong>The comparison starts with a wired route serving the same load.</p>
        </section>
        <section className="mg-row" id="what">
          <h2><span aria-hidden="true">02 /</span>What would count as evidence?</h2>
          <p>A useful test would report power at both ends, distance, losses and the field around the link under comparable conditions.</p>
          <p className="mg-note"><strong>Evidence status</strong>No verified performance results are presented here. <Link href="/roadmap">Read the research plan →</Link></p>
        </section>
      </div>
    </article>
  );
}
