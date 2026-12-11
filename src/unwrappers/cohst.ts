import { createPathUnwrapper } from '../utils/factories.js'

const prefixRegex = /^\/pdcst\/[A-Za-z0-9]+\//i

// Cohost download measurement prefix (cohst.app/pdcst/<id>/<target>), where the target drops its
// scheme.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapCohst = createPathUnwrapper({
  hosts: 'cohst.app',
  prefix: prefixRegex,
})
