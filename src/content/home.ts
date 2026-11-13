/*
 * What the home page says, as data, for the readers that don't run its scripts: answer engines, crawlers and
 * agents (see src/lib/aeo.ts). Every line is word for word from the page (src/pages/Landing/markup/main.html);
 * Landing.test.ts fails if one of them stops appearing there.
 */

export const HOME = {
  headline: 'Run a bigger business than your headcount.',
  sub: 'An Eigi answers your leads, chases your invoices and keeps your CRM current, in the tools you already use. You approve what goes out.',
  about: 'We make AI work for you. Each Eigi does real work on its own computer, inside your tools. Real engineers set them up and stay. Buddy is the part you talk to.',

  /** How it is built: "Not a chatbot. A system, five layers deep." */
  layers: [
    { name: 'User interfaces', line: 'Work comes in where you already are.' },
    { name: 'Agent layer', line: 'The right Eigi picks up the job.' },
    { name: 'Harness layer', line: 'Every step runs inside your rules, and is logged.' },
    { name: 'Context layer', line: 'It reads what your business already knows.' },
    { name: 'Model layer', line: 'Each step goes to the smallest model that does it well.' },
  ],

  /** Build with Eigi: "Four Eigis for the work that stops waiting on you." */
  eigis: [
    { name: 'Sales', jobs: ['Reply to new leads in minutes', 'Keep the CRM current', 'Turn a brief into a proposal'], waits: 'Waits on every email that goes out as you' },
    { name: 'Support', jobs: ['Answer repeat questions', 'Find a missing order', 'Catch up on Discord'], waits: 'Waits on replies that promise anything new' },
    { name: 'Operations', jobs: ['Confirm tomorrow\'s bookings', 'Chase a supplier update', 'Prepare for the morning'], waits: 'Waits on messages to customers in your name' },
    { name: 'Finance & admin', jobs: ['Chase unpaid invoices', 'Check a supplier invoice', 'Get the weekly update ready'], waits: 'Waits on anything that moves money' },
  ],

  /** How fast it moves: "A first draft this week. A whole function by the end of the quarter." */
  pace: [
    { when: 'This week', step: 'The first draft', detail: 'One Eigi, running on your real data, tried by your team on the work you actually do.' },
    { when: 'This month', step: 'The first handover', detail: 'That job live in your tools and used every day. Approval rules set, team trained.' },
    { when: 'This quarter', step: 'The first function', detail: 'A whole function, support, sales or ops, running on Eigis that share what they know, built around how you work.' },
  ],

  /** Security and control. */
  security: [
    { point: 'Nothing goes out without you.', detail: 'Anything sent in your name, or that moves money, waits for your approval.' },
    { point: 'Only the access the job needs.', detail: 'Each agent gets only the accounts and permissions its job needs, and you can revoke them any time.' },
    { point: 'Every action on the record.', detail: 'Every agent action is logged, so you can see what was done, when and why.' },
    { point: 'You decide on training.', detail: 'Opt out of model training any time. Data from the browser extension or Instagram is never used for it.' },
  ],
} as const
