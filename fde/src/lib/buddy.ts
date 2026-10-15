// Buddy answers on WhatsApp, the same number as the rest of eigi.ai. The ref says which button the chat
// came from, so a conversation can be traced back to this page.
const BUDDY_NUMBER = '918956086025'; // +91 89560 86025

/** A wa.me link that opens a chat with Buddy, first message already typed. */
export const buddy = (text: string, ref: string) =>
  `https://wa.me/${BUDDY_NUMBER}?text=${encodeURIComponent(`Hi Buddy, ${text}\n\nref: ${ref}`)}`;

/** Buddy's email, for people who would rather write. */
export const BUDDY_EMAIL = 'buddy@eigi.ai';
