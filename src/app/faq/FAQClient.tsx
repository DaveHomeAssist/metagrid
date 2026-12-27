"use client";

import Link from "next/link";
import { useState } from "react";
import { Section, SectionLabel, SectionTitle } from "@/components/Section";
import FadeIn from "@/components/FadeIn";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: ReadonlyArray<FAQItem> = [
  {
    question: "Has Metagrid powered a data center?",
    answer: "This is a research concept. These pages provide no verified demonstration of power delivery to a data center.",
  },
  {
    question: "Where would the energy come from?",
    answer: "The proposed transmitter would draw electricity from an existing source. The wireless link would cover one segment of the route.",
  },
  {
    question: "How far could it reach?",
    answer: "Range is unresolved. A meaningful distance claim would need the input power, useful output, alignment and test conditions alongside it.",
  },
  {
    question: "Could people safely cross the path?",
    answer: "That has not been established. The proposed sensing and shutdown mechanisms would need testing under normal and fault conditions.",
  },
  {
    question: "When could a site use it?",
    answer: "There is no confirmed delivery date here. The proposed work begins with feasibility studies and controlled measurements.",
  },
];

export default function FAQClient() {
  const [open, setOpen] = useState<number | null>(null);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd),
        }}
      />
      <Section>
        <FadeIn>
          <SectionLabel text="FAQ / Concept stage" />
          <SectionTitle level={1}>Questions about <em>the concept.</em></SectionTitle>
        </FadeIn>
        <div role="region" aria-label="Frequently asked questions" className="mt-8 max-w-[720px]">
          {FAQ_ITEMS.map((item, i) => (
            <FadeIn key={item.question} delay={i * 0.08}>
              <div className="border-b border-[#1f2533] py-5">
                <button
                  type="button"
                  onClick={() => setOpen((current) => (current === i ? null : i))}
                  className="bg-transparent border-none cursor-pointer flex justify-between items-center w-full text-left p-0"
                  aria-expanded={open === i}
                  aria-controls={`faq-panel-${i}`}
                  id={`faq-header-${i}`}
                >
                  <span className="font-[var(--font-display)] text-base font-semibold text-white">
                    {item.question}
                  </span>
                  <span aria-hidden="true"
                    className="font-[var(--font-mono)] text-lg text-[#00d4aa] shrink-0 ml-4 transition-transform duration-200"
                    style={{ transform: open === i ? "rotate(45deg)" : "rotate(0deg)" }}
                  >
                    +
                  </span>
                </button>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-hidden={open !== i}
                  aria-labelledby={`faq-header-${i}`}
                  className="grid transition-[grid-template-rows] duration-300 ease-out"
                  style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="font-[var(--font-body)] text-sm text-[#8892a4] leading-relaxed mt-3 pr-10">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
        <Link className="mg-action" href="/contact">Ask the team →</Link>
      </Section>
    </>
  );
}
