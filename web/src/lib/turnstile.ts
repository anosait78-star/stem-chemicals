/** Asks Cloudflare whether the visitor passed the bot check. Any doubt counts as a failure. */
export async function passedBotCheck(token: FormDataEntryValue | null, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) throw new Error('TURNSTILE_SECRET_KEY is not set. See .env.example')
  if (typeof token !== 'string' || !token) return false

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
    signal: AbortSignal.timeout(10_000),
  })
  const result = (await response.json()) as { success?: boolean }
  return result.success === true
}
