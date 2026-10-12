/** Eigi's roles. Experience bands and positioning come from the hiring brief. */
export const OPEN_ROLES = [
  {
    id: 'gtm-intern', title: 'GTM Intern', track: 'Storytelling & growth', experience: 'Internship',
    promise: 'Introduce our AI teammates to the world.',
    summary: 'Build a brand people feel something about. Bring our Eigis to life through stories, creators, and real demonstrations that teach humans how to work with AI.',
    mission: 'We see distribution as theatre: recognizable AI personalities, an empathetic voice, and stories people want to follow. You’ll help create that world while making it useful, approachable, and unmistakably AI.',
    work: [
      'Create short videos, recurring characters, and everyday stories that show an Eigi doing useful work alongside a human.',
      'Find creators who understand the product. Give them clear ideas and room to make content in their own voice.',
      'Build a library of sharp hooks and repeatable formats. Test, learn from the response, and adapt the ideas that resonate.',
      'Turn attention into conversations, qualified leads, and people actually using Eigi. Learn what brings the right people in.',
    ],
    fit: [
      'You have a feel for internet culture, storytelling, and what makes someone stop scrolling.',
      'You can write, shoot, or edit, and enjoy working with other creators to make something worth watching.',
      'You use AI in your own work, stay curious about people, and can make a technical product feel accessible.',
      'You take ownership of experiments and care about what people do after watching.',
    ],
    proof: 'Send work you’re proud of: a video, a creator collaboration, or a growth experiment. Add one short idea for introducing an Eigi to the world.',
  },
  {
    id: 'sherpa-fde', title: 'Sherpa', track: 'AI Forward Deployed Engineer', experience: '0–1 years of experience',
    promise: 'Build AI around how a business really works.',
    summary: 'Become an AI transformation partner. Work with clients to understand their business, then use the Eigi stack to build a solution that fits their entire workflow.',
    mission: 'You’re an AI-native builder with product taste and engineering curiosity. You can move between a conversation about the business and the code that makes the solution real, with a Sensei to learn from.',
    work: [
      'Listen to clients, map their workflows and systems, and work out where an AI teammate can make a meaningful difference.',
      'Build with the Eigi stack: agents, tools, APIs, and the interfaces people need to get their work done.',
      'Test real scenarios, inspect failures, and improve the experience with your Sensei before and after launch.',
      'Help clients adopt what you build and bring their feedback into the product. Stay close to the business outcome.',
    ],
    fit: [
      'You’re a recent graduate or early-career engineer with 0–1 years of experience and something real you’ve built.',
      'AI is part of how you learn and build. You can also explain, inspect, and debug the code it helps you create.',
      'You have a feel for useful products and a foundation in code, APIs, data, and how systems connect.',
      'You ask good questions, communicate clearly with clients, and can make progress when the problem is still taking shape.',
    ],
    proof: 'Share a working project, demo, or repository. Tell us the problem, who it helps, how you built it, and one trade-off you made.',
  },
  {
    id: 'sensei-fde', title: 'Sensei', track: 'FDE Engineering Lead', experience: '3–4 years of experience',
    promise: 'Lead the delivery. Grow the builders.',
    summary: 'Lead client transformations while staying hands-on. Bring production engineering judgment and help a team of Sherpas deliver an AI-native experience that works in the real world.',
    mission: 'You’ve worked on production systems and understand how enterprise software fits together. You can turn an ambiguous business need into a clear delivery plan, coach younger engineers, and own the quality of the result.',
    work: [
      'Own client discovery, solution architecture, and delivery from the first scoped workflow to a working production system.',
      'Write and review code. Make sound decisions about integrations, access, reliability, evaluation, and operational support.',
      'Coach Sherpas through design, debugging, reviews, and client conversations. Give useful feedback and create room for ownership.',
      'Build reusable delivery patterns and keep clients aligned on scope, trade-offs, progress, and measurable business outcomes.',
    ],
    fit: [
      'You bring 3–4 years of engineering experience and evidence of shipping and operating production systems.',
      'You understand enterprise codebases, API contracts, data flows, failure modes, and the choices that keep systems maintainable.',
      'You’re hands-on with AI tools and agent workflows, and use testing and evaluation to judge what is ready for real users.',
      'You combine product judgment, systems thinking, and a calm coaching style. You can lead through ambiguity without waiting for perfect instructions.',
    ],
    proof: 'Tell us about a production system you owned: its architecture, a difficult engineering decision, and how you helped teammates deliver. Share only work you’re permitted to disclose.',
  },
] as const

/** Direct link also selects the role when opened in a fresh tab. */
export function applicationLink(role: typeof OPEN_ROLES[number]) {
  return `/careers/?role=${role.id}#apply`
}
