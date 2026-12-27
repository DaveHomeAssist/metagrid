import { pageMeta } from "@/components/Research";
import FAQClient from "./FAQClient";

export const metadata = pageMeta("faq", "FAQ", "Questions about wireless power, evidence and the proposed research.");

export default function FAQPage() {
  return <div className="mg-edit"><FAQClient /></div>;
}
