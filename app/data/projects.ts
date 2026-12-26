export interface RepoLink {
  /** Rendered as "{labels joined with ' and '} on GitHub": "Source on GitHub", "Client and API on GitHub". */
  label: string
  href: string
}

export interface Project {
  id: string
  name: string
  /** Stack line under the name in the tab list. */
  stack: string
  summary: string
  /** The 3D stack, bottom layer first. The last layer is the top one. */
  layers: readonly [string, ...string[]]
  /** Public repositories only. A project that is still being designed has none. */
  repos: readonly RepoLink[]
  /** Set while there is nothing to try: the stack is drawn as a plan, and this is said where the links go. */
  planned?: string
}

export const projects: readonly Project[] = [
  {
    id: 'formsnexus',
    name: 'FormsNexus',
    stack: 'In design',
    summary: 'A light service for the contact forms of websites, made to be stable and simple.',
    layers: ['Form endpoint', 'Delivery', 'Your inbox'],
    repos: [],
    planned: 'Designing. Nothing to try yet.',
  },
  {
    id: 'umami-cloud-go',
    name: 'Self-hosted analytics on AWS',
    stack: 'Go, AWS CDK',
    summary: 'Infrastructure as code to deploy and manage a self-hosted Umami Analytics instance on AWS.',
    layers: ['AWS', 'CDK stack in Go', 'Umami Analytics'],
    repos: [{ label: 'Source', href: 'https://github.com/IlmarLopez/umami-cloud-go' }],
  },
  {
    id: 'portfolio',
    name: 'This portfolio',
    // Every technology named here must be in package.json (AC-24, Q11): the motion is plain CSS.
    stack: 'Nuxt, Tailwind, CSS motion',
    summary: 'Prerendered and versioned, with every edition kept alive.',
    layers: ['Nuxt, prerendered', 'Tailwind CSS', 'CSS motion'],
    repos: [{ label: 'Source', href: 'https://github.com/IlmarLopez/ilmarlopez.github.io' }],
  },
]
