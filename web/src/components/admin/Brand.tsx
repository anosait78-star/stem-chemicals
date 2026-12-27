import type { ServerProps } from 'payload'

import { langOf } from './sections'

/** Logo on the sign-in page, for light and dark */
export const Logo = () => (
  <span className="stm-logo">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="stm-logo-light" src="/brand/logo-light.png" alt="STEM Chemicals" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="stm-logo-dark" src="/brand/logo-dark.png" alt="" aria-hidden="true" />
  </span>
)

/** Small mark at the start of the path in the top bar */
export const Mark = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className="stm-mark" src="/icon.svg?v=3" alt="" width={24} height={24} />
)

export const LoginIntro = ({ i18n }: ServerProps) => (
  <h1 className="stm-login-title">{langOf(i18n.language) === 'ar' ? 'لوحة التحكم' : 'Control panel'}</h1>
)
