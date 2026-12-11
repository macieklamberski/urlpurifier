import { createQueryUnwrapper } from '../utils/factories.js'

// smry.ai paywall and summary proxy (smry.ai/proxy?url=<target>).
// Opt-in: unwrapping returns the live page, not the copy. The proxy serves a page the reader may
// not otherwise see.
export const unwrapSmry = createQueryUnwrapper({
  hosts: 'smry.ai',
  path: '/proxy',
  params: ['url'],
})
