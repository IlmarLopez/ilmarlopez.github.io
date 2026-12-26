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
  /** By username, so that no phone number is published. */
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
    'I’m a Senior Software Engineer at Stori, a Mexican fintech, where I’ve worked across product and platform teams, from customer-facing features to architecture and finance integrations. I design and build APIs and serverless services in Go and Python on AWS. Now moving toward Forward Deployed Engineering: building next to the people who use it, from the first question to production.',
    'Before Stori I was a full stack developer and technical lead building educational platforms. I aspire to create impactful contributions.',
  ],
  aboutStrong: ['Senior Software Engineer at Stori', 'APIs and serverless services in Go and Python on AWS'],
  email: 'me@ilmarlopez.com',
  whatsapp: 'https://wa.me/ilmarlopez',
  contactPrompt: ['Have something', 'to build?'],
}
