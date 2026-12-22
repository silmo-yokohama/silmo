// 仕様: SCR-contact
import { Markdown } from '@/components/ui/markdown/Markdown';
import { storesContacts } from '@/data/contacts';
import { CONTACT_HEAD, CONTACT_USE, contactSource } from '@/domain/contact';
import { ContactForm } from '@/features/contact/ContactForm';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';

export const metadata = pageMetadata('お問い合わせ', '/contact');

export default function Page() {
  return (
    <FileView source={contactSource()} language="markdown">
      <Markdown source={CONTACT_HEAD} toHref={fileLink} />
      {!storesContacts() && (
        <p className="file-note mx-0 md:mx-0">
          プレビューです。送ると本番と同じ確かめ方で試せますが、どこにも届きません。
        </p>
      )}
      <ContactForm>
        <Markdown source={CONTACT_USE} toHref={fileLink} />
      </ContactForm>
    </FileView>
  );
}
