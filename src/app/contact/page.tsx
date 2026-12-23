// 仕様: SCR-contact
import { Markdown } from "@/components/ui/markdown/Markdown";
import { storesContacts } from "@/data/contacts";
import { CONTACT_HEAD } from "@/domain/contact";
import { toHref } from "@/domain/files";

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
      <Markdown source={CONTACT_HEAD} toHref={toHref} />
      {!storesContacts() && (
        <p className="contact-note">
          プレビューです。送ると本番と同じ確かめ方で試せますが、どこにも届きません。
        </p>
      )}
      <ContactSection />
    </FilePage>
  );
}
