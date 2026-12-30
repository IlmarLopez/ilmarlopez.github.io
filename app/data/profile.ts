export interface Profile {
  name: string
  /** The name with its accent, as some people type it. */
  accentedName: string
  jobTitle: string
  /** One sentence under the hero heading. */
  lead: string
  /** About copy, one entry per paragraph. */
  about: readonly [string, ...string[]]
  /** The words of `about` set in bold: what a reader should leave with. */
  aboutStrong: readonly string[]
  email: string
  /** By number (52 is Mexico): a link by username does not reach anyone until WhatsApp activates the username. */
  whatsapp: string
  /** The closing question, one entry per line. */
  contactPrompt: readonly [string, string]
}

export const profile: Profile = {
  name: 'Ilmar Lopez',
  accentedName: 'Ilmar López',
  jobTitle: 'Senior Software Engineer',
  lead: 'Senior engineer at Stori, building serverless APIs in Go and Python.',
  about: [
    'I’m a Senior Software Engineer at Stori, a Mexican fintech, where I’ve worked across many teams, from the most widely used parts of the product to finance integrations and architecture. I design and build APIs and serverless services in Go and Python on AWS. Now moving toward Forward Deployed Engineering: building next to the people who use it, from the first question to production.',
    'Before Stori I was a full stack developer and technical lead building educational platforms.',
  ],
  aboutStrong: ['Senior Software Engineer at Stori', 'APIs and serverless services in Go and Python on AWS'],
  email: 'me@ilmarlopez.com',
  whatsapp: 'https://wa.me/526647291355',
  contactPrompt: ['Have something', 'to build?'],
}
