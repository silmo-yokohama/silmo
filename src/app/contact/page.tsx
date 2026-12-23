// 仕様: SCR-contact
import { fileMetadata } from "../page-metadata";
import { PlaceholderPage } from "../placeholder/PlaceholderPage";

export const metadata = fileMetadata(
  "CONTACT.md",
  "お仕事のご相談や、サイトの不具合のご連絡は、こちらのフォームからどうぞ。",
);

export default function ContactPage() {
  return <PlaceholderPage title="お問い合わせ" />;
}
