/*
 * The FDE page (/fde/): Eigi's forward-deployed engineers. Copy carried over word for word from the earlier
 * standalone FDE page (fde/src/pages/LandingPage), now drawn with the home page's own components.
 * The two capabilities are project concepts, labelled as such: no invented clients or results.
 */

export const FDE_HERO = {
  eyebrow: 'Forward deployed engineers',
  heading: ['Your mission.', 'Our engineers.'],
  lede: 'Closer to the problem. Faster to the deployed solution.',
  body: 'We embed with your team to design, build, and deploy AI products and systems that work in the real world.',
}

/** From ambition to execution: four stages, one team. */
export const FDE_STAGES = [
  { tag: '01', name: 'Your mission.', copy: 'Start with the problem you want to solve. We work with your team to define what a useful outcome looks like.', tags: ['Your ambition', 'Your constraints', 'A shared direction'] },
  { tag: '02', name: 'Our engineers.', copy: 'Engineers embedded with your people, connecting the data, tools, and decisions that make your business work.', tags: ['Embedded team', 'Connected context', 'Working prototypes'] },
  { tag: '03', name: 'Closer to the problem.', copy: 'Build around real workflows. Test with the people who use the product, and refine it through honest feedback.', tags: ['Real workflows', 'Continuous feedback', 'Measured quality'] },
  { tag: '04', name: 'Faster to the deployed solution.', copy: 'Take the system into everyday use, with evaluation, monitoring, and a clear plan for ownership.', tags: ['Production integration', 'Evaluation', 'Team handover'] },
]

/** An engagement, first week to production. */
export const FDE_ENGAGEMENT = [
  { name: 'Embed', sub: 'Learn the work' },
  { name: 'Connect', sub: 'Wire in context' },
  { name: 'Build', sub: 'Ship the workflow' },
  { name: 'Evaluate', sub: 'Prove it works' },
  { name: 'Deploy', sub: 'Run it daily' },
]

export const FDE_APPROACH = {
  heading: ['We go to your client.', 'We make AI stick.'],
  copy: 'We go where the work happens. Embedded with your team, we connect your data, tools, and ideas to build AI that moves your business forward.',
  line: 'Close to the problem. Committed to the outcome.',
}

/** Human ingenuity: many disciplines, one direction. */
export const FDE_DISCIPLINES = [
  { label: 'AI engineering', title: 'Intelligence with intent.', copy: 'Models are one part of the system. Connect them to the right context, evaluate their behavior, and shape an experience people can trust.', tags: ['Retrieval & reasoning', 'Agentic workflows', 'Evaluation'] },
  { label: 'Systems architecture', title: 'Complexity, connected.', copy: 'Bring data, tools, and infrastructure together. Design clear interfaces and reliable workflows that fit the way your organization operates.', tags: ['Data foundations', 'Integrations', 'Reliability'] },
  { label: 'Product engineering', title: 'Built around people.', copy: 'Translate a hard problem into a useful product. Prototype with your team, learn from real use, and carry that understanding into production.', tags: ['Prototyping', 'User experience', 'Production delivery'] },
]

/** Different skills, shared ambition. */
export const FDE_FOCUS = ['Reasoning', 'Retrieval', 'Orchestration', 'Evaluation', 'Data systems', 'Human insight', 'Reliable delivery', 'Real impact']

/** What we can build together: two project concepts. */
export const FDE_CAPABILITIES = [
  {
    id: 'knowledge-copilot', category: 'Enterprise AI / Knowledge systems', title: 'Enterprise knowledge copilot.',
    description: 'Turn scattered information into answers your team can trace and trust.',
    detail: 'A connected knowledge layer across your documents and business tools. Retrieve relevant context, respect access permissions, and give your team answers with sources.',
    steps: ['Connect approved sources', 'Retrieve permission-aware context', 'Generate a grounded answer', 'Evaluate quality with your team'],
  },
  {
    id: 'document-processing', category: 'Intelligent workflows / Automation', title: 'Intelligent document processing.',
    description: 'Extract, validate, and route documents with human approval built in.',
    detail: 'A workflow that connects incoming information to the next useful action. Combine structured extraction, business rules, and human approval before updating your systems.',
    steps: ['Understand incoming information', 'Apply your business rules', 'Route exceptions for review', 'Take action in your tools'],
  },
]

/** Areas of expertise: the FDE machine, end to end. Four stations, twenty jobs. */
export const FDE_STATIONS = [
  { title: 'Discover', description: 'Find the problem worth solving.', items: ['Workflow discovery', 'Opportunity mapping', 'Success criteria', 'Technical feasibility', 'Delivery roadmap'] },
  { title: 'Connect', description: 'Give intelligence the right context.', items: ['Data integration', 'Knowledge retrieval', 'Access controls', 'API orchestration', 'Context design'] },
  { title: 'Engineer', description: 'Build the system around reality.', items: ['AI applications', 'Agent workflows', 'Product interfaces', 'Evaluation pipelines', 'Human oversight'] },
  { title: 'Deploy', description: 'Make it work beyond the prototype.', items: ['Production integration', 'Observability', 'Reliability testing', 'Team enablement', 'Continuous improvement'] },
]

/** Your team, extended: how we work. */
export const FDE_METHOD = [
  { step: '01', title: 'Embed.', sub: 'Get close to the work.', copy: 'We join your team to understand your workflows, constraints, and what a useful result looks like.' },
  { step: '02', title: 'Engineer.', sub: 'Build around your reality.', copy: 'We connect the right models, data, and tools. Prototype with your people, then test against real tasks.' },
  { step: '03', title: 'Deploy.', sub: 'Make it work, every day.', copy: 'We take the system into production with evaluation, monitoring, and a clear plan for ownership.' },
]

/** The building blocks: intelligence, connected. */
export const FDE_BLOCKS = [
  { name: 'Reasoning', detail: 'Connect models to the context behind your decisions.' },
  { name: 'Knowledge', detail: 'Bring approved data and documents into one useful system.' },
  { name: 'Agents', detail: 'Coordinate tools and actions with clear human oversight.' },
  { name: 'Automation', detail: 'Turn repetitive handoffs into dependable workflows.' },
  { name: 'Retrieval', detail: 'Find relevant answers with sources your team can trace.' },
  { name: 'Evaluation', detail: 'Measure quality and reliability against real tasks.' },
  { name: 'Voice AI', detail: 'Build responsive conversational interfaces for your users.' },
  { name: 'Documents', detail: 'Extract useful information from complex documents.' },
]

export const FDE_FAQ = [
  { q: 'What is a forward deployed engineer?', a: 'Forward deployed engineers work closely with your team where the problem happens. We learn your workflows, connect the relevant data and tools, and build AI systems around the people who will use them.' },
  { q: 'How is this different from a typical development agency?', a: 'The work starts with understanding the problem together, rather than simply implementing a fixed feature list. Engineers stay involved through discovery, integration, evaluation, and handover, adapting the solution as we learn from real use.' },
  { q: 'What kinds of AI projects can we build together?', a: 'Examples include knowledge copilots, document processing, conversational interfaces, and workflows that connect AI to your existing tools. We choose the approach around your use case, available data, and how you will measure success.' },
  { q: 'Do we need clean data or an AI team to get started?', a: 'You do not need a finished data platform or an internal AI team. We start by reviewing the information, systems, and expertise you already have, then identify the access, data preparation, and team involvement the project needs.' },
  { q: 'How do you approach data access and reliability?', a: 'We agree on data boundaries, permissions, and deployment requirements before connecting systems. Evaluation, monitoring, and human review are designed around the workflow, especially where an incorrect answer or action could have consequences.' },
  { q: 'What happens after the first version is built?', a: 'We test the system with your team, review it against agreed outcomes, and refine it for everyday use. Documentation, handover, and any ongoing support are agreed as part of the engagement so your team knows how to operate and maintain it.' },
  { q: 'How do we start, and how long will it take?', a: 'Start with a conversation about the workflow you want to improve. We define a focused first scope, success criteria, and the dependencies together. Timing and cost depend on the integrations, data readiness, and complexity; we agree them before implementation.' },
]
