import { createQueryUnwrapper } from '../utils/factories.js'

// Mix share form (mix.com/mixit?url=<page>).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapMixShare = createQueryUnwrapper({
  hosts: 'mix.com',
  path: '/mixit',
  params: 'url',
  ignoreLinkFragment: true,
})
