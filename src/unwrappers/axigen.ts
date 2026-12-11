import { createQueryUnwrapper } from '../utils/factories.js'

// Axigen WebMail link redirect on an organization's own mail server
// (<mail host>/redir.hsp?url=<target>). Each organization runs it on its own host, so the exact
// path and an http `url` are the guard, not the host.
// Opt-in: the shim's page needs a sign-in, which unwrapping skips.
export const unwrapAxigen = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'redir.hsp',
  path: '/redir.hsp',
  params: 'url',
  requireHttp: true,
})
