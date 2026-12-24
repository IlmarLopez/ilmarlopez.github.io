import { experience } from '~/data/experience'
import { profile } from '~/data/profile'
import { socials } from '~/data/socials'

/** The canonical origin. `www` answers 301 to it, and the previews are copies of it. */
export const SITE_URL = 'https://ilmarlopez.com'

const DESCRIPTION = `${profile.name}, ${profile.jobTitle} at Stori. I build serverless APIs in Go and Python on AWS.`
const CARD_ALT = `${profile.name}, ${profile.jobTitle} at Stori`

const absolute = (path: string) => new URL(path, SITE_URL).href

/** schema.org `Person` (RF-18). */
function person() {
  const employer = experience.find((entry) => entry.state === 'active')
  const school = experience.find((entry) => entry.state === 'education')
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.jobTitle,
    worksFor: employer && { '@type': 'Organization', name: employer.short },
    url: absolute('/'),
    image: absolute('/img/hero/me_v2.webp'),
    sameAs: socials.map((social) => social.href),
    email: profile.email,
    knowsLanguage: ['es', 'en'],
    alumniOf: school && { '@type': 'CollegeOrUniversity', name: school.name },
  }
}

/** The head a shared or indexed page needs (RF-18): description, canonical, Open Graph, Twitter and the person. */
export function shareHead(path: string): Parameters<typeof useHead>[0] {
  const url = absolute(path)
  const title = `${profile.name}, ${profile.jobTitle}`
  const image = absolute('/og.png')
  return {
    link: [{ rel: 'canonical', href: url }],
    meta: [
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: profile.name },
      { property: 'og:title', content: title },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: CARD_ALT },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: DESCRIPTION },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: CARD_ALT },
    ],
    script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(person()) }],
  }
}
