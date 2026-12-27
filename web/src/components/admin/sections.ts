/** Icon (from public/icons.svg) and colour family of every section in the panel */
export const sections: Record<string, { icon: string; tone: 'green' | 'gold' | 'slate' }> = {
  products: { icon: 'package', tone: 'green' },
  crops: { icon: 'wheat', tone: 'green' },
  deficiencies: { icon: 'leaf', tone: 'green' },
  posts: { icon: 'news', tone: 'green' },
  certificates: { icon: 'award', tone: 'green' },
  applications: { icon: 'handshake', tone: 'gold' },
  messages: { icon: 'mail', tone: 'gold' },
  distributors: { icon: 'store', tone: 'gold' },
  documents: { icon: 'shield', tone: 'gold' },
  media: { icon: 'image', tone: 'slate' },
  users: { icon: 'user', tone: 'slate' },
  'site-settings': { icon: 'gear', tone: 'slate' },
}

/** Fields the quick search looks in, for sections worth searching */
export const searchable: Record<string, { title: string; fields: string[] }> = {
  products: { title: 'name', fields: ['name', 'grade', 'slug'] },
  crops: { title: 'name', fields: ['name', 'slug'] },
  deficiencies: { title: 'title', fields: ['title', 'slug'] },
  posts: { title: 'title', fields: ['title', 'slug'] },
  applications: { title: 'company', fields: ['company', 'reference', 'fullName', 'mobile'] },
  messages: { title: 'name', fields: ['name', 'mobile', 'subject'] },
  distributors: { title: 'name', fields: ['name', 'city', 'phone'] },
}

export type Lang = 'ar' | 'en'
export const langOf = (language: string): Lang => (language === 'en' ? 'en' : 'ar')
