import { profile } from '~/data/profile'

/** The chat with what has been written so far. `said` is a whole sentence or message, and may be empty. */
export function whatsappHref(name: string, said: string) {
  const hello = name ? `Hi Ilmar, I’m ${name}.` : 'Hi Ilmar'
  const text = said ? `${hello}${name ? '' : '.'} ${said}` : hello
  return `${profile.whatsapp}?text=${encodeURIComponent(text)}`
}
