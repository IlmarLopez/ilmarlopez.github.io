import { cvEntries } from './cv'
import { profile } from './profile'
import { socials } from './socials'
import { PALETTES, type PaletteName } from '~/utils/palette'

export const COMMAND_GROUPS = ['Navigate', 'Actions', 'Links'] as const

export type Command = {
  id: string
  group: (typeof COMMAND_GROUPS)[number]
  label: string
  /** Other words someone might type for it. */
  keywords?: string
} & (
  | { kind: 'link'; href: string; newTab?: boolean; action?: 'say-hi' }
  | { kind: 'theme' }
  | { kind: 'palette'; palette: PaletteName }
  | { kind: 'copy-email' }
)

/** What the command palette offers (RF-13 and spec 002, PR H), in the order it lists them. */
export const commands: readonly Command[] = [
  { id: 'top', group: 'Navigate', label: 'Top', keywords: 'home start', kind: 'link', href: '/#top' },
  { id: 'experience', group: 'Navigate', label: 'Experience', keywords: 'roles career jobs', kind: 'link', href: '/#experience' },
  { id: 'work', group: 'Navigate', label: 'Work', keywords: 'projects repositories', kind: 'link', href: '/#work' },
  { id: 'tools', group: 'Navigate', label: 'Tools', keywords: 'skills stack', kind: 'link', href: '/#tools' },
  { id: 'contact', group: 'Navigate', label: 'Contact', kind: 'link', href: '/#contact' },
  { id: 'versions', group: 'Navigate', label: 'All versions', keywords: 'history', kind: 'link', href: '/versions' },
  { id: 'say-hi', group: 'Actions', label: 'Say hi', keywords: 'contact message write', kind: 'link', href: `mailto:${profile.email}`, action: 'say-hi' },
  { id: 'cv', group: 'Actions', label: 'View CV', keywords: 'resume pdf', kind: 'link', href: cvEntries[0].href, newTab: true },
  { id: 'copy-email', group: 'Actions', label: 'Copy email', keywords: 'mail address', kind: 'copy-email' },
  { id: 'theme', group: 'Actions', label: 'Toggle theme', keywords: 'dark light mode', kind: 'theme' },
  ...PALETTES.map((palette): Command => ({ id: palette.name, group: 'Actions', label: `${palette.label} accent`, keywords: 'color palette', kind: 'palette', palette: palette.name })),
  ...socials.map((social): Command => ({ id: social.id, group: 'Links', label: social.label, kind: 'link', href: social.href })),
  { id: 'v1', group: 'Links', label: 'Version 1, archived', keywords: 'old previous', kind: 'link', href: 'https://v1.ilmarlopez.com' },
]

/** The commands whose label, group or other words contain every word of the query. */
export function matchCommands(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return commands.filter((command) => {
    const text = `${command.label} ${command.group} ${command.keywords ?? ''}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
