import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Note } from "@/components/ui/note";

export const metadata: Metadata = {
  title: "Privacy · ShareParty Toy Passport",
};

// PLACEHOLDER: plain-words summary until the full policy (Sri Lanka PDPA and
// other markets) is written. Keep it in step with what the site collects.
const SECTIONS = [
  {
    title: "What we collect",
    items: [
      "Your first name, and your town if you add it, when you log a toy.",
      "The month you logged it.",
      "The message you leave for the next family: your written words, or a voice recording of up to 60 seconds.",
      "For a recording, the words in it, typed out by our team so everyone can read them.",
    ],
  },
  {
    title: "What we never ask for",
    items: ["Your address, phone number or email.", "Your surname or your children's names."],
  },
  {
    title: "Who can see it",
    items: [
      "Our team checks every name and message, and listens to every recording, before it appears.",
      "Once approved, your first name, town, month and message (recordings included) can be seen or heard by anyone who scans this toy's QR code.",
    ],
  },
  {
    title: "Cookies",
    items: [
      "One remembers that you've seen the short \"how it works\" story, so it doesn't play again.",
      "One lets you leave your message without typing the Toy ID again. It lasts 24 hours and is removed once you post.",
      "We don't use advertising or tracking cookies.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <Container size="family" className="flex flex-col gap-8">
      <h1 className="font-display text-title text-forest">Privacy</h1>

      {SECTIONS.map((section) => (
        <section key={section.title}>
          <h2 className="font-display text-section text-forest">{section.title}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <Note title="Full privacy policy">
        We&rsquo;re finishing our full policy. It will explain how long we keep messages
        and how to ask us to remove yours.
      </Note>
    </Container>
  );
}
