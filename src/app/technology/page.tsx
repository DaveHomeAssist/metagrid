import { Intro, IndexRows, pageMeta, LinkStudy } from "@/components/Research";

const lead = "The proposal combines engineered surfaces, feedback control and relays. Each adds a separate question for the lab.";
export const metadata = pageMeta("technology", "Technology", lead);

export default function TechnologyPage() {
  return (
    <article className="mg-wrap mg-paper">
      <div className="mg-split">
        <Intro label="Technology" title={<>How might a <em>link work?</em></>} lead={lead} />
        <LinkStudy />
      </div>
      <IndexRows href="/safety" next="Review the safety questions" rows={[
        [
          "Metamaterials",
          "A patterned surface could shape the field leaving the transmitter. Its value depends on how much energy reaches the receiver.",
          "Proposed comparison",
          "Compare identical links with and without the surface. Track losses and heating.",
        ],
        [
          "Adaptive control",
          "A controller would use receiver feedback to adjust the array as alignment changes.",
          "Open question",
          "What happens when a reading arrives late or the receiver moves?",
        ],
        [
          "Relay network",
          "An intermediate node could divide a difficult route into shorter links. Each transfer would add losses.",
          "Proposed comparison",
          "Compare a direct link with a relay path at the same total distance and load.",
        ],
      ]} />
    </article>
  );
}
