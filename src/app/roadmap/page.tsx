import { Intro, IndexRows, pageMeta } from "@/components/Research";

const lead = "These are proposed research steps. Progress would depend on evidence at each stage. No milestones or delivery dates are confirmed.";
export const metadata = pageMeta("roadmap", "Roadmap", lead);

export default function RoadmapPage() {
  return (
    <article className="mg-wrap mg-paper">
      <Intro label="Roadmap" title={<>From a model to a <em>bench test.</em></>} lead={lead} />
      <IndexRows href="/technology" next="Examine the proposed design" rows={[
        [
          "Feasibility",
          "Define a reference load and route. Model the power budget and compare predicted losses with measurements from a controlled bench study.",
          "Decision point",
          "Can independent runs reproduce the result within stated uncertainty?",
        ],
        [
          "Subsystems",
          "Evaluate the array, receiver and control loop separately. Include misalignment and sensor faults in the test plan.",
          "Decision point",
          "Which failures remain undetected?",
        ],
        [
          "Integration",
          "Only after subsystem review, consider a controlled prototype that combines sensing, transfer and shutdown.",
          "Decision point",
          "Do measured losses and fault responses justify further research?",
        ],
      ]} />
    </article>
  );
}
