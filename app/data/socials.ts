import { profile } from './profile'

export interface Social {
  id: 'github' | 'linkedin' | 'whatsapp' | 'dev' | 'codepen'
  label: string
  href: string
  /** Said by a screen reader and on hover, where the label alone does not say whom it reaches. It contains the label. */
  name?: string
}

/** The email lives in `profile.email`. The CV link comes first in Contact and is built from `cv.ts`. */
export const socials: readonly Social[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/IlmarLopez' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/ilmarlopez' },
  { id: 'whatsapp', label: 'WhatsApp', href: profile.whatsapp, name: `WhatsApp: write to ${profile.name}` },
  { id: 'dev', label: 'DEV', href: 'https://dev.to/ilmarlopez' },
  { id: 'codepen', label: 'CodePen', href: 'https://codepen.io/ilmarlopez' },
]
