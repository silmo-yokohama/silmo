// 仕様: SCR-contact
import { storesContacts } from "@/data/contacts";
import { CONTACT_INTRO, CONTACT_TITLE } from "@/domain/contact";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";
import { ContactSection } from "./ContactSection";

const FILE = "CONTACT.md";

export const metadata = fileMetadata(
  FILE,
  "お仕事のご相談や、サイトの不具合のご連絡は、こちらのフォームからどうぞ。",
);

export default function ContactPage() {
  return (
    <FilePage file={FILE}>
      <h1>{CONTACT_TITLE}</h1>
      {CONTACT_INTRO.map((text) => (
        <p key={text}>{text}</p>
      ))}
      {!storesContacts() && (
        <p className="contact-note">
          プレビューです。送ると本番と同じ確かめ方で試せますが、どこにも届きません。
        </p>
      )}
      <ContactSection />
    </FilePage>
  );
}
