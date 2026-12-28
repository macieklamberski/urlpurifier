import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/redirector\/[^/]+$/i

// OpenAthens redirector, which signs a library's readers in on a publisher's site
// (go.openathens.net/redirector/<library domain>?url=<target>).
// Opt-in: unwrapping skips the library's sign-in, which opens the pages it pays for.
export const unwrapOpenAthens = createQueryUnwrapper({
  hosts: 'go.openathens.net',
  path: pathRegex,
  params: 'url',
})
