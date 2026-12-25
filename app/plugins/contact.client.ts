/**
 * The sentence of Contact (M-26): "I'm ___, I want to build ___, write me at ___". Plain DOM code, because
 * ContactSection never hydrates, and delegated to the document, so it also serves a section rendered later.
 *
 * What it sends is what the "Say hi" dialog sends, through the same function and with the same checks.
 */
import { profile } from '~/data/profile'
import { problemMessage, problemOf, type HiField } from '~/utils/hi/validate'

type Blank = HTMLInputElement | HTMLTextAreaElement

/** No blank gets smaller than this to fit its line. */
const SMALLEST_PX = 16

const blanks = (form: HTMLFormElement) => [...form.querySelectorAll<Blank>('.blank input, .blank textarea')]
const fieldOf = (blank: Blank) => blank.name as HiField

/** Undoes the scroll a field made to reach its caret while it was still the old size. */
function settle(blank: Blank) {
  if (blank.parentElement!.hasAttribute('data-over')) return
  blank.scrollLeft = 0
  blank.scrollTop = 0
}

/** Gives a blank the size of what is in it, and says whether it is filled. */
function size(blank: Blank) {
  const box = blank.parentElement!
  const mirror = box.querySelector<HTMLElement>('.mirror')!
  // The zero-width space keeps a trailing space or a new line from collapsing.
  mirror.textContent = `${blank.value || blank.placeholder}\u200B`
  box.toggleAttribute('data-ok', problemOf(fieldOf(blank), blank.value) === null)
  if (box.classList.contains('wraps')) {
    box.toggleAttribute('data-long', mirror.offsetHeight > 1.5 * parseFloat(getComputedStyle(mirror).lineHeight))
    return
  }
  box.style.removeProperty('--fit')
  box.removeAttribute('data-over')
  box.removeAttribute('data-long')
  if (mirror.scrollWidth <= mirror.clientWidth) return
  const share = mirror.clientWidth / mirror.scrollWidth
  const smallest = SMALLEST_PX / parseFloat(getComputedStyle(box).fontSize)
  box.style.setProperty('--fit', String(Math.max(smallest, share)))
  if (share >= smallest) return
  box.setAttribute('data-over', '')
  box.setAttribute('data-long', '')
}

function fit(blank: Blank) {
  size(blank)
  settle(blank)
  // Safari may scroll after this, with the new size already in place.
  requestAnimationFrame(() => settle(blank))
}

/** The WhatsApp link says what the blanks say so far. The visitor's address is not needed there. */
function write(form: HTMLFormElement) {
  const value = (name: HiField) => form.querySelector<Blank>(`[name="${name}"]`)!.value.trim()
  const name = value('name')
  const idea = value('message').replace(/[\s.!…]+$/, '')
  const text = [name ? `Hi Ilmar, I’m ${name}.` : 'Hi Ilmar', idea && `I want to build ${idea}.`].filter(Boolean)
  form.querySelector<HTMLAnchorElement>('.wa')!.href = `${profile.whatsapp}?text=${encodeURIComponent(text.join(name ? ' ' : '. '))}`
}

function say(form: HTMLFormElement, ...content: (string | Node)[]) {
  form.querySelector('.status')!.replaceChildren(...content)
}

/** Says what can be done with what is written so far: by email it takes all three, by WhatsApp no address. */
function guide(form: HTMLFormElement) {
  const filled = (name: HiField) => {
    const blank = form.querySelector<Blank>(`[name="${name}"]`)!
    return problemOf(name, blank.value) === null
  }
  const ready = filled('name') && filled('message')
  form.querySelector('.wa')!.toggleAttribute('data-ready', ready)
  let hint = 'Fill the blanks. WhatsApp doesn’t need your email.'
  if (ready && !filled('email')) {
    const typed = form.querySelector<Blank>('[name="email"]')!.value.trim()
    hint = `${typed ? 'Check' : 'Add'} your email, or send it on WhatsApp without one.`
  } else if (ready) {
    hint = matchMedia('(pointer: coarse)').matches ? 'Ready when you are.' : 'Press Enter to send the email.'
  }
  // Unchanged words are left alone, so a screen reader does not repeat them on every letter.
  if (form.querySelector('.status')!.textContent !== hint) say(form, hint)
}

function refresh(form: HTMLFormElement) {
  blanks(form).forEach(fit)
  write(form)
  if (form.dataset.state === 'sending') return
  form.querySelector('.send')!.textContent = 'Send email →'
  guide(form)
}

function unmark(blank: Blank) {
  blank.removeAttribute('aria-invalid')
  blank.removeAttribute('aria-describedby')
  blank.parentElement!.removeAttribute('data-bad')
}

export default defineNuxtPlugin((nuxtApp) => {
  const accessKey = useRuntimeConfig().public.web3formsKey.trim()
  let request: AbortController | null = null
  let mounted: HTMLFormElement | null = null

  const formOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLFormElement>('#contact .say') : null)

  async function send(form: HTMLFormElement) {
    if (form.dataset.state) return
    const all = blanks(form)
    const bad = all.find((blank) => problemOf(fieldOf(blank), blank.value) !== null)
    if (bad) {
      bad.setAttribute('aria-invalid', 'true')
      bad.setAttribute('aria-describedby', 'say-status')
      bad.parentElement!.setAttribute('data-bad', '')
      say(form, problemMessage(fieldOf(bad), problemOf(fieldOf(bad), bad.value)!))
      bad.focus()
      return
    }

    const values = Object.fromEntries(all.map((blank) => [blank.name, blank.value.trim()])) as Record<HiField, string>
    const button = form.querySelector<HTMLButtonElement>('.send')!
    form.dataset.state = 'sending'
    button.disabled = true
    button.textContent = 'Sending…'
    say(form, '')
    all.forEach((blank) => (blank.readOnly = true))
    request = new AbortController()
    try {
      const { deliverMessage } = await import('~/utils/hi/deliver')
      const botcheck = form.querySelector<HTMLInputElement>('.hp')!.checked
      const message = `I want to build ${values.message.replace(/[\s.!…]+$/, '')}.`
      await deliverMessage({ ...values, message }, { accessKey, botcheck, signal: request.signal })
    } catch (error) {
      // Leaving the page aborts the request: that is the visitor's choice and not a failure to report.
      if (error instanceof DOMException && error.name === 'AbortError') return
      delete form.dataset.state
      button.disabled = false
      all.forEach((blank) => (blank.readOnly = false))
      refresh(form)
      const link = Object.assign(document.createElement('a'), { href: `mailto:${profile.email}`, textContent: profile.email })
      say(form, 'That did not go through. Your words are still here. Try again, or write to ', link, '.')
      button.focus()
      return
    }

    form.querySelector('.done-name')!.textContent = values.name.split(/\s+/)[0]!
    form.querySelector('.done-email')!.textContent = values.email
    form.dataset.state = 'sent'
    form.querySelector<HTMLElement>('.done')!.focus({ preventScroll: true })
  }

  function again(form: HTMLFormElement) {
    delete form.dataset.state
    form.reset()
    form.querySelector<HTMLButtonElement>('.send')!.disabled = false
    blanks(form).forEach((blank) => (blank.readOnly = false))
    refresh(form)
    blanks(form)[0]!.focus()
  }

  document.addEventListener('input', (event) => {
    const form = formOf(event.target)
    if (!form) return
    unmark(event.target as Blank)
    refresh(form)
  })

  document.addEventListener('keydown', (event) => {
    const form = formOf(event.target)
    // Shift+Enter is a new line, and an input method uses Enter to accept what it is composing.
    if (!form || event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    if (!(event.target as Element).matches('.blank input, .blank textarea')) return
    event.preventDefault()
    void send(form)
  })

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const copy = target?.closest<HTMLElement>('#contact [data-copy]')
    if (copy) {
      // Where the clipboard is refused the address is still there to select.
      navigator.clipboard?.writeText(copy.dataset.copy!).then(
        () => {
          copy.textContent = 'Copied'
          setTimeout(() => (copy.textContent = 'Copy'), 1600)
        },
        () => {},
      )
      return
    }
    const form = formOf(target)
    if (!form) return
    if (target!.closest('.send')) void send(form)
    else if (target!.closest('.again')) again(form)
  })

  // The width of the line changes what fits in it; a web font that arrives late changes the width of the text.
  const resize = () => mounted && blanks(mounted).forEach(fit)
  addEventListener('resize', resize, { passive: true })
  void document.fonts.ready.then(resize)

  function sync() {
    const form = document.querySelector<HTMLFormElement>('#contact .say')
    if (form === mounted) return
    request?.abort()
    mounted = form
    if (!form) return
    // The browser may have restored what was typed before.
    refresh(form)
  }

  onNuxtReady(sync)
  nuxtApp.hook('page:finish', sync)
})
