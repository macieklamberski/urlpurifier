import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/redirect\/\d+$/i

// Klix.ba outbound link redirect (www.klix.ba/redirect/<article id>?url=<target>). A raw target
// ends at its first `&`, as in the redirect's own answer.
export const unwrapKlix = createQueryUnwrapper({
  hosts: 'www.klix.ba',
  path: pathRegex,
  params: 'url',
})
