// 仕様: SCR-contact
import { Markdown } from '@/components/ui/markdown/Markdown';
import { storesContacts } from '@/data/contacts';
import { CONTACT_HEAD, CONTACT_USE, contactSource } from '@/domain/contact';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';
import { ContactSection } from './ContactSection';

export const metadata = pageMetadata({
  title: 'お問い合わせ',
  path: '/contact',
  description: 'お仕事のご相談や、サイトの不具合のご連絡は、こちらのフォームからどうぞ。',
});

export default function Page() {
  return (
    <FileView source={contactSource()} language="markdown">
      <Markdown source={CONTACT_HEAD} toHref={fileLink} />
      {!storesContacts() && (
        <p className="file-note mx-0 md:mx-0">
          プレビューです。送ると本番と同じ確かめ方で試せますが、どこにも届きません。
        </p>
      )}
      <ContactSection>
        <Markdown source={CONTACT_USE} toHref={fileLink} />
      </ContactSection>
    </FileView>
  );
}
