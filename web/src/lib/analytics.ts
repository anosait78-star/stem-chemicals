declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/** Counts something that matters to sales. Does nothing while analytics is off. No personal data. */
export function track(event: string, details: Record<string, string> = {}) {
  window.gtag?.('event', event, details)
}
