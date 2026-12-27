import { pageMeta } from "@/components/Research";
import ContactForm from "./ContactForm";

export const metadata = pageMeta("contact", "Contact", "Contact Metagrid about the wireless power concept, research or press inquiries.");

export default function ContactPage() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Metagrid",
    url: "https://davehomeassist.github.io/metagrid/",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd),
        }}
      />
      <div className="mg-edit"><ContactForm /></div>
    </>
  );
}
