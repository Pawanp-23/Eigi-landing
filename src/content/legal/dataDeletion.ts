import { p, ul, type LegalDoc } from './types.ts'

const EMAIL = '[buddy@eigi.ai](mailto:buddy@eigi.ai)'

export const DATA_DELETION: LegalDoc = {
  path: '/data-deletion/',
  title: 'Data Deletion',
  effective: 'September 26, 2026',
  modified: 'September 26, 2026',
  intro: [
    `This page explains how to delete the data that Eigi (eigi.ai) holds about you, including any data obtained through connected platforms such as Instagram / Meta. If you have any trouble, email us at ${EMAIL} and we will help.`,
  ],
  sections: [
    {
      id: 'instagram', title: '1. Delete data from a connected Instagram account', blocks: [
        p('When you connect an Instagram professional (business or creator) account, Eigi stores an encrypted access token and the mapping between that account and your Eigi workspace, and processes inbound Direct Messages (and, where you enable it, comments) to generate replies on your behalf. To delete this data:'),
        ul([
          'In your Eigi dashboard, go to **Channels → Instagram → Disconnect**. This immediately deletes the stored Instagram access token, account mapping, and central delivery identifiers, and stops Eigi from routing or sending messages for that account.',
          'You can also revoke Eigi’s access from your Instagram / Meta account settings (**Settings → Apps and websites** → remove Eigi).',
        ]),
        p('Meta may still deliver an in-flight webhook after disconnect. Eigi verifies and discards such an event without routing it to an agent or adding its account or message identifiers to the delivery ledger.'),
      ],
    },
    {
      id: 'extension', title: '2. Remove the Eigi browser extension and its data', blocks: [
        p('If you installed the Eigi browser extension, three separate steps remove three separate things, and you can do any of them on their own:'),
        ul([
          '**Stop browser access:** switch off My Chrome in your Eigi settings. The extension stays installed but the agent can no longer act in your browser.',
          '**Remove this browser’s credentials:** open the extension’s side panel and choose Sign out. This erases the stored session credential and the device pairing for that Chrome.',
          '**Remove the extension entirely:** open chrome://extensions in Chrome and remove Eigi. Chrome deletes the extension and everything it stored locally, including the list of websites you had allowed.',
        ]),
        p('Web pages the agent read and screenshots it took are part of the conversation you asked for, so they are deleted with that conversation, or with your account using section 3 below.'),
      ],
    },
    {
      id: 'account', title: '3. Delete your Eigi account and all associated data', blocks: [
        p(`To delete your entire Eigi account and all data associated with it, your profile, connected channels, conversations, and any stored content, email [buddy@eigi.ai](mailto:buddy@eigi.ai?subject=Data%20Deletion%20Request) from the email address on your account with the subject **"Data Deletion Request"**. We will verify the request and send a confirmation when deletion is complete.`),
      ],
    },
    {
      id: 'what-when', title: '4. What we delete, and when', blocks: [
        ul([
          '**Connected-platform tokens and mappings** (e.g. your Instagram access token): deleted immediately when you disconnect.',
          '**Instagram delivery identifiers**: normally expire within 7 days and are deleted immediately when you disconnect.',
          '**Account and runtime content data**, including Instagram message transcripts, inbox/lease files, session routes, derived memory, and downloaded media: deleted within **30 days** of a verified deletion request.',
          '**Backups**: residual copies retained in encrypted backups are isolated from ordinary processing and overwritten on our documented backup cycle. If a backup is restored for disaster recovery, the verified deletion request is reapplied.',
        ]),
        p('For more detail on how long we keep data and how we protect it, see our [Privacy Policy](/privacy-policy) (Data Retention).'),
        p('Instagram Platform Data is never retained for generalized AI model training, advertising, profiling, or unrelated analytics.'),
      ],
    },
    {
      id: 'contact', title: '5. Contact', blocks: [
        p(`Questions about deleting your data? Contact us at ${EMAIL}.`),
      ],
    },
  ],
}
