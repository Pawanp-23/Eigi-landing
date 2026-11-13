/*
 * The AI-Native Founder Cookbook: every word on /cookbook/ and its ten recipe pages, taken word for word from
 * the approved cookbook doc (Part 2, the page copy; 29 October 2026). Don't edit the wording here: change the doc,
 * then regenerate. Formatting (which lines are headings, lists or code) lives in the page components.
 */

export type TrackId = 'A' | 'B'

export interface Recipe {
  n: number
  track: TrackId
  slug: string
  /** the H1, a question exactly as founders ask it */
  question: string
  shortAnswer: string
  for: string
  setup: string
  cost: string
  ingredients: string[]
  /** a line under the ingredients list, when the doc has one */
  notes: string[]
  steps: string[]
  prompts: { label: string; text: string }[]
  humanCheck: string
  doneWhen: string
  levelUp?: string
}

/** When the free-tier details on the recipe pages were last checked. */
export const CHECKED = '29 Oct 2026'

export const COOKBOOK = {
  "hero": {
    "eyebrow": "The AI-Native Founder Cookbook",
    "h1": "Run your business on AI. One recipe at a time.",
    "sub": "Copyable setups for founders, solopreneurs and teams under ten. Free tools first. Each one takes an afternoon, not a roadmap.",
    "cta": "Start with recipe 1 ↓"
  },
  "email": {
    "heading": "Get new recipes weekly",
    "sub": "One copyable setup in your inbox every week. Free. Unsubscribe anytime.",
    "placeholder": "you@company.com",
    "button": "Get new recipes weekly",
    "success": "You’re in. The next recipe is on its way."
  },
  "intro": [
    "AI-native means AI runs the operations and you make the judgment calls. Not a chatbot tab you forget about. Not five tools you now manage.",
    "This cookbook has two tracks.",
    "Track A: Start AI-native. You’re new, or about to launch. Build it right the first time.",
    "Track B: Go AI-native. You already run on spreadsheets, inboxes and your own memory. Move one job at a time.",
    "Every recipe follows the same shape: what it fixes, the tools, the steps, a prompt you can copy, and the one point where a human signs off. Pick the one that hurts most this week. Ship it. Come back for the next."
  ],
  "tracks": [
    {
      "id": "A",
      "title": "Start AI-native",
      "description": "For founders who are new, or about to launch. No legacy to untangle, so build the AI layer in from day one."
    },
    {
      "id": "B",
      "title": "Go AI-native",
      "description": "For businesses already running on spreadsheets, inboxes and the founder’s memory. Don’t rip anything out. Move one job at a time, starting with recipe 6."
    }
  ],
  "faq": [
    {
      "q": "What does AI-native mean for a small business?",
      "a": "AI runs the repeat operations, like replies, scheduling, follow-ups, reminders and reports, and a human makes the judgment calls. An AI-decorated business has a chatbot tab open. An AI-native one has handed real work to AI and checks the output."
    },
    {
      "q": "How much does it cost to make a small business AI-native?",
      "a": "You can start at $0. Tally’s free plan covers unlimited forms, Cal.com is free for one user, Zapier’s free plan includes 100 tasks a month on two-step Zaps, and n8n is free if you self-host it. The real cost is the afternoon it takes to set each one up."
    },
    {
      "q": "Do I need to know how to code?",
      "a": "No. Eight of the ten recipes need no code at all. Recipes 5 and 9 use n8n, which is a visual builder, but self-hosting it means running a small server, so get help if that’s new to you."
    },
    {
      "q": "What should I automate first?",
      "a": "The task that repeats most and needs the least judgment. Do the one-hour audit in recipe 6 before buying any tool. It’s tempting to start with the most annoying task. Start with the most frequent one."
    },
    {
      "q": "Should I use Zapier or n8n?",
      "a": "Zapier if you want zero setup and your automations have two steps: its free plan caps you at 100 tasks a month and one action per Zap. n8n if you need multi-step workflows or higher volume: the self-hosted Community Edition is free with no execution cap, but you run the server."
    },
    {
      "q": "Is it safe to let AI email my customers?",
      "a": "Yes, with one rule: anything with your name or money on it waits for your approval. Let AI send instant acknowledgments. Keep tailored replies, invoices, refunds and complaints as drafts you send yourself."
    },
    {
      "q": "Should I hire an AI engineer instead?",
      "a": "Not first. A full-time AI hire is slow to find and expensive for a team under ten, and tools alone rarely stick without someone owning them. Start with one recipe. If you want help, bring in someone who embeds with your team, ships one use case, and expands from there."
    },
    {
      "q": "How long does it take to become AI-native?",
      "a": "One job at a time. One recipe a week is a realistic pace for a solo founder. Ten weeks in, the operations of your business look different."
    }
  ],
  "closing": {
    "eyebrow": "Rather not cook?",
    "h2": "You run your business. We run your AI.",
    "body": "Every recipe here works on your own. If you’d rather hand it over, an eigi sherpa sets it up with you, ships the first one fast, and stays until it sticks.",
    "cta": "Tell Buddy the job you’d hand over first ↗"
  }
} as const

export const RECIPES: Recipe[] = [
  {
    "n": 1,
    "ingredients": [
      "Tally for the lead form (free plan: unlimited forms and submissions)",
      "Zapier free plan (100 tasks a month, two-step Zaps) for the instant reply",
      "WhatsApp Business app, for an after-hours away message",
      "Claude or ChatGPT, free tier, for the drafts",
      "Gmail"
    ],
    "notes": [],
    "steps": [
      "Write a one-page brief: what you sell, rough prices in USD, who it’s not for, your booking link, and three replies you’ve sent before that worked.",
      "Swap your contact email for a Tally form. Ask five things: name, email, what they need, budget, timeline.",
      "In WhatsApp Business, turn on the away message for after hours. Point it to the form.",
      "In Zapier, connect Tally to Gmail: new submission → send a short “got it, you’ll hear from me by 10am your time” email. That’s one trigger and one action, so it fits the free plan.",
      "Each morning, paste the night’s submissions and your brief into Claude with the prompt below. Edit, then send."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "You're replying to inbound leads for my business. My brief is below, then the leads.\nFor each lead, write a reply under 120 words that:\n- answers what they asked, using only facts from my brief\n- says plainly if we're not a fit, and why\n- ends with my booking link if they are a fit\nFlag any lead where you'd need information my brief doesn't have.\n\nBRIEF:\n[paste]\n\nLEADS:\n[paste]"
      }
    ],
    "shortAnswer": "Send every lead to a form, fire an instant acknowledgment, and have AI draft a real reply from a one-page brief about your business. You approve the drafts over morning coffee. Leads hear back in minutes, and nothing personal goes out without you.",
    "for": "solo founders selling across US time zones",
    "setup": "about 1 hour",
    "cost": "$0",
    "humanCheck": "the instant acknowledgment is automatic. Every tailored reply waits for you.",
    "doneWhen": "every lead gets an acknowledgment in under 5 minutes and a real answer the same morning.",
    "levelUp": "move step 5 into n8n (free when self-hosted) so drafts land in your Gmail drafts folder on their own.",
    "track": "A",
    "slug": "reply-to-leads-while-you-sleep",
    "question": "How do I reply to leads while I sleep?"
  },
  {
    "n": 2,
    "ingredients": [
      "Cal.com free plan (one user, unlimited event types)",
      "Google Calendar",
      "Claude or ChatGPT, free tier"
    ],
    "notes": [],
    "steps": [
      "Connect Cal.com to your calendar so it only offers free slots. Set your time zone so prospects see times in theirs.",
      "Create two event types: a 15-minute intro and a 45-minute working session. Add a 10-minute buffer after each.",
      "Add three booking questions: company website, what they want solved, what they’ve tried.",
      "Turn on email reminders 24 hours and 1 hour before.",
      "Put the intro link everywhere: email signature, X bio, the form confirmation from recipe 1.",
      "Before each call, paste the booking answers into the prompt below."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "I have a call with this person. Here's what they told me when booking, and their website.\nGive me:\n1. What they likely need, in one sentence\n2. Three questions I should ask\n3. One thing I should NOT pitch yet\nKeep it to five lines.\n\nBOOKING ANSWERS:\n[paste]\nWEBSITE:\n[paste URL or homepage text]"
      }
    ],
    "shortAnswer": "Give people one booking link with your rules built in: call length, buffers, the questions you need answered first. Then have AI turn their answers into a five-line brief before each call. You never send a “does Tuesday work?” email again, and you walk in prepared.",
    "for": "anyone doing more than three external calls a week",
    "setup": "about 45 minutes",
    "cost": "$0",
    "humanCheck": "none needed for booking. You own the call.",
    "doneWhen": "zero scheduling emails in a week, and every call starts with a brief.",
    "track": "A",
    "slug": "book-sales-calls-without-back-and-forth",
    "question": "How do I book sales calls without the back-and-forth?"
  },
  {
    "n": 3,
    "ingredients": [
      "A meeting notes tool with transcripts (Granola, or the transcript built into Google Meet or Zoom)",
      "Claude or ChatGPT, free tier",
      "Google Sheets as your CRM: one row per person, columns for name, company, stage, last contact, next step"
    ],
    "notes": [],
    "steps": [
      "Tell people at the start that you’re recording for notes. Ask, every time. Some US states require everyone on the call to consent.",
      "Set up the Google Sheet with the five columns above.",
      "After the call, paste the transcript into the prompt below.",
      "Send the email draft. Paste the CRM row into your sheet.",
      "Add the action items to wherever you track tasks."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Here's a call transcript. Return five things:\n1. Summary in three sentences\n2. Decisions made\n3. Action items as \"owner: task: due date\" (write \"no date\" if none was set)\n4. A follow-up email from me, under 100 words, confirming the action items\n5. One CSV row: name, company, stage, today's date, next step\nOnly use what's in the transcript. Don't invent dates or commitments.\n\nTRANSCRIPT:\n[paste]"
      }
    ],
    "shortAnswer": "Record and transcribe every call, then hand the transcript to AI with one prompt that returns a summary, decisions, action items with owners, a follow-up email and a CRM row. It takes five minutes after each call instead of thirty, and nothing you promised gets lost.",
    "for": "founders who sell, hire and partner on calls",
    "setup": "about 30 minutes",
    "cost": "$0 to start",
    "humanCheck": "you read the email before it goes. AI mishears names and numbers.",
    "doneWhen": "every call has a follow-up sent within an hour.",
    "track": "A",
    "slug": "turn-calls-into-follow-ups",
    "question": "How do I turn every call into follow-ups without writing notes?"
  },
  {
    "n": 4,
    "ingredients": [
      "Gmail labels and filters",
      "Claude or ChatGPT (connected to Gmail if your plan allows it, otherwise paste)"
    ],
    "notes": [],
    "steps": [
      "Create four labels: Reply today, Waiting on them, Money, FYI.",
      "Build filters that skip the inbox for newsletters, receipts and notifications. Send receipts to Money.",
      "Once a day, give AI your unread emails (sender, subject, first lines).",
      "Run the prompt below. Apply the labels it suggests.",
      "Edit and send the Reply today drafts. Archive the rest."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Sort these emails into: Reply today, Waiting on them, Money, FYI.\nRules: customers and anyone who pays me go first. Anything with a deadline this week is Reply today.\nFor each Reply today email, draft a reply under 80 words in a direct, friendly tone.\nReturn a table: sender, subject, label, one-line reason.\n\nEMAILS:\n[paste]"
      }
    ],
    "shortAnswer": "Let filters remove the noise, then give AI one daily pass to sort what’s left into four piles and draft replies for the urgent pile. You spend your email time deciding, not reading.",
    "for": "anyone whose inbox is their to-do list",
    "setup": "about 40 minutes",
    "cost": "$0",
    "humanCheck": "AI sorts and drafts. You send.",
    "doneWhen": "your inbox gets to zero in one sitting a day.",
    "track": "A",
    "slug": "stop-drowning-in-email",
    "question": "How do I stop drowning in email as a solo founder?"
  },
  {
    "n": 5,
    "ingredients": [
      "Google Sheets: client, email, invoice number, amount (USD), due date, status",
      "n8n, self-hosted Community Edition (free, unlimited workflows and executions; you pay for the server)",
      "Claude or ChatGPT API, or n8n’s built-in AI node",
      "Gmail"
    ],
    "notes": [
      "Zapier’s free plan won’t work here. This needs more than two steps."
    ],
    "steps": [
      "Move every open invoice into the sheet. One row each.",
      "In n8n, set a schedule trigger for Monday 9am in your time zone.",
      "Read the sheet. Filter rows where status is not “paid” and the due date has passed.",
      "For each one, have AI write a reminder using the prompt below. The tone gets firmer with days overdue.",
      "Save each reminder as a Gmail draft, not a sent email.",
      "Monday morning: review the drafts, send, and mark paid invoices in the sheet."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Write a payment reminder email.\nClient: {{name}}. Invoice {{number}} for ${{amount}}, due {{due_date}}, now {{days_overdue}} days overdue.\nTone: 1–7 days = friendly nudge. 8–30 days = clear and direct. 30+ days = firm, mention next steps.\nUnder 90 words. Include the invoice number and amount. No guilt-tripping."
      }
    ],
    "shortAnswer": "Keep every invoice in one sheet, and let a weekly automation find the overdue ones and draft polite reminders into your Gmail drafts. You review and hit send. No invoice sits unpaid because you forgot to ask.",
    "for": "service businesses, freelancers and agencies",
    "setup": "about 2 hours",
    "cost": "$0 self-hosted",
    "humanCheck": "reminders are drafts. Money emails never send on their own.",
    "doneWhen": "no invoice goes more than seven days overdue without a reminder.",
    "track": "A",
    "slug": "get-paid-on-time",
    "question": "How do I get paid on time without chasing invoices?"
  },
  {
    "n": 6,
    "ingredients": [
      "Last week’s calendar, sent emails and chat history",
      "A blank sheet with four columns: task, times per week, minutes each, needs judgment (yes/no)",
      "Claude or ChatGPT, free tier"
    ],
    "notes": [],
    "steps": [
      "Go through last week day by day. Write down every task, however small.",
      "Fill in the four columns. Be honest about the minutes.",
      "Run the prompt below on the list.",
      "Pick the top task. Write down who owns it and the date it’ll be running.",
      "Find the matching recipe in this cookbook. Do only that one this week."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Here's every task from my last week, with how often it repeats, how long it takes, and whether it needs my judgment.\nRank the top 5 to hand to AI. Score = times per week x minutes, then push down anything that needs judgment.\nFor each, say: what AI does, what I still decide, and the simplest tool to start with.\n\nTASKS:\n[paste]"
      }
    ],
    "shortAnswer": "Start with a one-hour audit of last week, not a tool. List every task you did, score each on how often it repeats and how much judgment it needs, and automate the one that repeats most and needs the least judgment. One job done well beats ten half-automated.",
    "for": "any founder who’s tried AI and nothing stuck",
    "setup": "1 hour",
    "cost": "$0",
    "humanCheck": "you pick the task. AI only ranks.",
    "doneWhen": "one task is chosen, owned and dated.",
    "track": "B",
    "slug": "where-to-start-ai-native",
    "question": "Where do I start making my business AI-native?"
  },
  {
    "n": 7,
    "ingredients": [
      "Google Sheets (or Excel)",
      "Claude or ChatGPT, with file upload"
    ],
    "notes": [],
    "steps": [
      "Pick the sheets that matter. Usually customers, orders or projects, and money.",
      "Fix the shape: one header row, one row per customer or order, no blank rows, no merged cells, no color-only meaning.",
      "Use one date format (YYYY-MM-DD) and keep amounts in USD in their own column.",
      "Add a “README” tab: one line per column saying what it means.",
      "Export as CSV and upload to AI with the prompt below."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "This is my business data. The README tab explains each column.\nAnswer using only this data. Show the rows you used. If the data can't answer it, say so.\n\nQuestion: [e.g. who are my top 10 customers by revenue this year, and who hasn't ordered in 60 days?]"
      }
    ],
    "shortAnswer": "Clean up the two or three spreadsheets that actually run your business: one row per thing, one column per fact, no merged cells, one date format. Add a tab that explains each column. Then AI can answer questions about your business in one prompt instead of you digging for an hour.",
    "for": "businesses where the truth lives in a messy Google Sheet",
    "setup": "half a day",
    "cost": "$0",
    "humanCheck": "ask AI to show the rows behind every number. Spot-check two.",
    "doneWhen": "you get an answer about your own business in one prompt, with the rows to prove it.",
    "track": "B",
    "slug": "make-business-data-ai-ready",
    "question": "How do I make my business data usable by AI?"
  },
  {
    "n": 8,
    "ingredients": [
      "Your inbox, texts and community chats",
      "Your existing docs: pricing, policies, onboarding steps",
      "An AI assistant that can hold your docs (a Claude Project or a custom GPT; check what your plan includes)"
    ],
    "notes": [],
    "steps": [
      "Copy the last 50 customer questions into one doc. Remove names and contact details.",
      "Run the first prompt below to group them and draft answers.",
      "Correct every answer yourself. This is the step that matters.",
      "Publish the top 15 as a FAQ page on your site.",
      "Load the corrected FAQ and your docs into the assistant with the second prompt as its instructions.",
      "Start by using it yourself to draft replies. Give it to customers only after a week of good drafts."
    ],
    "prompts": [
      {
        "label": "Copy this prompt (grouping)",
        "text": "Here are 50 customer questions and my business docs.\nGroup the questions into the 15 most common topics.\nFor each, draft an answer using only my docs. Mark any answer where my docs don't cover it."
      },
      {
        "label": "Copy this prompt (assistant instructions)",
        "text": "You answer customer questions for [business]. Use only the FAQ and docs provided.\nIf the answer isn't there, or the customer is upset, or it involves a refund or money, say:\n\"Let me get [name] to answer this one\" and stop.\nKeep answers under 80 words."
      }
    ],
    "shortAnswer": "Collect your last 50 customer questions, have AI group them and draft answers from your own docs, fix the answers yourself, and load them into an AI assistant with one rule: if unsure, hand it to a human. Repeat questions stop reaching you, and you get a public FAQ page out of it.",
    "for": "businesses answering the same questions by email, text or Discord",
    "setup": "about 3 hours",
    "cost": "$0 to start",
    "humanCheck": "refunds, complaints and anything off-script go to a person. Always.",
    "doneWhen": "you stop answering the same five questions every week.",
    "track": "B",
    "slug": "answer-repeat-customer-questions",
    "question": "How do I answer repeat customer questions without hiring support?"
  },
  {
    "n": 9,
    "ingredients": [
      "Your cleaned-up sheets from recipe 7",
      "n8n, self-hosted Community Edition (free)",
      "An AI node in n8n (Claude or OpenAI API)",
      "Slack or Gmail for delivery"
    ],
    "notes": [],
    "steps": [
      "Decide the five numbers that matter each week. Write them down. Don’t add more.",
      "In n8n, add a schedule trigger for Friday 4pm in your time zone.",
      "Read the sheets. Calculate this week, last week and the change in code, not in AI.",
      "Pass the calculated numbers to the AI node with the prompt below.",
      "Send the draft to yourself on Slack or email. Edit, then forward."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Write a weekly update from these numbers. They're already calculated, don't recalculate them.\nFormat: one-line headline, then the 5 numbers with week-over-week change, then 2 lines on what moved and why (only if the notes explain it).\nUnder 150 words. No hype.\n\nNUMBERS:\n{{numbers}}\nNOTES FROM THIS WEEK:\n{{notes}}"
      }
    ],
    "shortAnswer": "Let a scheduled workflow pull the numbers from your sheets every Friday, have AI write the words around them, and send the draft to you. Code does the math, AI writes the summary, you approve. The report you spent two hours on becomes a ten-minute review.",
    "for": "founders sending weekly updates to a team, a client or investors",
    "setup": "about 3 hours",
    "cost": "$0 self-hosted",
    "humanCheck": "AI writes words, never numbers. You read it before anyone else does.",
    "doneWhen": "the Friday report arrives without you opening a spreadsheet.",
    "track": "B",
    "slug": "automate-weekly-report",
    "question": "How do I automate the weekly report I build by hand?"
  },
  {
    "n": 10,
    "ingredients": [
      "A screen recorder or voice notes (Loom’s free plan, or your phone)",
      "A transcript (most recorders make one)",
      "Claude or ChatGPT, free tier",
      "Notion or Google Docs to store SOPs"
    ],
    "notes": [],
    "steps": [
      "Pick a task you do at least weekly. Start with the one from recipe 6.",
      "Record yourself doing it. Say out loud what you check and why.",
      "Paste the transcript into the prompt below.",
      "Fill the gaps it flags.",
      "Hand the SOP to someone, or an AI agent, and watch them do the task. Fix wherever they get stuck."
    ],
    "prompts": [
      {
        "label": "Copy this prompt",
        "text": "Turn this transcript into an SOP someone new could follow without asking me.\nSections: When this runs (trigger), What you need (access, files), Steps (numbered), Decisions (if X then Y), Done when, Ask a human if.\nList every place I made a judgment call I didn't explain.\n\nTRANSCRIPT:\n[paste]"
      }
    ],
    "shortAnswer": "Record yourself doing the task once while talking through it. Have AI turn the transcript into an SOP with a trigger, steps, decision points and a clear finish line. Then test it: if someone else, or an AI agent, can finish the task from the SOP alone, it’s ready to hand over.",
    "for": "founders who are the only person who knows how things work",
    "setup": "about 1 hour per process",
    "cost": "$0",
    "humanCheck": "the “ask a human if” section is the most important part. Don’t skip it.",
    "doneWhen": "someone else finishes the task from the SOP alone.",
    "track": "B",
    "slug": "get-processes-out-of-your-head",
    "question": "How do I get processes out of my head so AI can run them?"
  }
]
