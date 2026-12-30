import { experience } from '~/data/experience'
import { profile } from '~/data/profile'
import { socials } from '~/data/socials'

/** The canonical origin. `www` answers 301 to it, and the previews are copies of it. */
export const SITE_URL = 'https://ilmarlopez.com'

// Shown under the title in a shared link and, if the search engine takes it, in a result. The title already says the name.
const DESCRIPTION = 'At Stori, a Mexican fintech, I build serverless APIs in Go and Python on AWS. Experience, projects and contact.'
const CARD_ALT = `${profile.name}, ${profile.jobTitle} at Stori`

/** What each route that can be shared says about itself. */
export const PAGES = {
  '/': { title: `${profile.name}, ${profile.jobTitle}`, description: DESCRIPTION },
  '/versions': { title: `Versions, ${profile.name}`, description: 'Every edition of this portfolio: Version 2, the current site, and Version 1, archived.' },
} as const

const absolute = (path: string) => new URL(path, SITE_URL).href

/** schema.org `Person` (RF-18). */
function person() {
  const employer = experience.find((entry) => entry.state === 'active')
  const school = experience.find((entry) => entry.state === 'education')
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.accentedName,
    jobTitle: profile.jobTitle,
    worksFor: employer && { '@type': 'Organization', name: employer.short },
    url: absolute('/'),
    image: absolute('/img/hero/me_v3-code.webp'),
    // WhatsApp is a way to write, not a profile.
    sameAs: socials.filter((social) => social.id !== 'whatsapp').map((social) => social.href),
    email: profile.email,
    contactPoint: { '@type': 'ContactPoint', contactType: 'professional inquiries', url: profile.whatsapp, availableLanguage: ['es', 'en'] },
    knowsLanguage: ['es', 'en'],
    alumniOf: school && { '@type': 'CollegeOrUniversity', name: school.name },
  }
}

/** schema.org `WebSite`: the name a search result puts above the address, in place of the domain. */
const website = () => ({ '@context': 'https://schema.org', '@type': 'WebSite', name: profile.name, alternateName: profile.accentedName, url: absolute('/') })

/** The head a shared or indexed page needs (RF-18): description, canonical, Open Graph and Twitter; the home adds the person. */
export function shareHead(path: keyof typeof PAGES): Parameters<typeof useHead>[0] {
  const url = absolute(path)
  const { title, description } = PAGES[path]
  const image = absolute('/og.png')
  return {
    link: [{ rel: 'canonical', href: url }],
    meta: [
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: CARD_ALT },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: CARD_ALT },
    ],
    script: path === '/' ? [person(), website()].map((data) => ({ type: 'application/ld+json', innerHTML: JSON.stringify(data) })) : [],
  }
}
