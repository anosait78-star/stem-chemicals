import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  {
    ignores: ['.next/', 'next-env.d.ts', 'src/payload-types.ts', 'src/app/(payload)/**'],
  },
]

export default eslintConfig
