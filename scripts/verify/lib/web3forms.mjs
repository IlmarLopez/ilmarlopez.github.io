// Stands in for Web3Forms and for the access key of the build, so that no check can send a real message.

/** The runtime config as the generated HTML carries it: `web3formsKey:""` when the build had no key. */
const KEY_IN_HTML = /web3formsKey:"[^"]*"/

export const KEY = 'test-key-not-a-real-one'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Gives the page `key` in place of the one its build has. Returns whether the page's HTML had one to replace. */
export async function setKey(page, base, key) {
  const origin = new URL(base).origin
  const state = { replaced: false }
  await page.route(
    (url) => url.origin === origin,
    async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue()
      const response = await route.fetch()
      const html = await response.text()
      state.replaced ||= KEY_IN_HTML.test(html)
      return route.fulfill({ response, body: html.replace(KEY_IN_HTML, `web3formsKey:"${key}"`) })
    },
  )
  return state
}

/**
 * Answers for Web3Forms. `mock.reply` is what the next calls get; `mock.calls` is what the page sent.
 * @returns {Promise<{ calls: { method: string, headers: Record<string, string>, body: any }[], reply: { status: number, body: unknown, raw?: string, delay: number, abort?: boolean } }>}
 */
export async function mockWeb3forms(page) {
  const mock = { calls: [], reply: { status: 200, body: { success: true, body: { message: 'ok' } }, delay: 50 } }
  await page.route('https://api.web3forms.com/**', async (route) => {
    try {
      const request = route.request()
      if (request.method() === 'OPTIONS') return await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
      mock.calls.push({ method: request.method(), headers: request.headers(), body: request.postDataJSON() })
      await sleep(mock.reply.delay)
      if (mock.reply.abort) return await route.abort('failed')
      return await route.fulfill({ status: mock.reply.status, contentType: 'application/json', body: mock.reply.raw ?? JSON.stringify(mock.reply.body) })
    } catch {
      // The page closed or gave up (the dialog was closed while sending) before the answer was ready.
    }
  })
  return mock
}
