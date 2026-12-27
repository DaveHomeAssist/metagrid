import { Intro, IndexRows, pageMeta } from "@/components/Research";

const lead = "The work spans system design, engineering and product development.";
export const metadata = pageMeta("team", "Team", lead);

export default function TeamPage() {
  return (
    <article className="mg-wrap mg-paper">
      <Intro label="Team" title={<>Who is behind <em>Metagrid?</em></>} lead={lead} />
      <IndexRows href="/contact" next="Contact the team" rows={[
        [
          "Connor",
          "Lead researcher and system architect. Connor’s focus includes the proposed architecture, safety modeling and research partnerships.",
          "Role",
          "Founder",
        ],
        [
          "Dave",
          "Engineering and product development.",
          "Role",
          "Engineering & Product",
        ],
      ]} />
    </article>
  );
}
