import { createPathUnwrapper } from '../utils/factories.js'

const prefixRegex = /^\/(?=https?(?::|%3A))/i

// Hypothesis Via annotation proxy (via.hypothes.is/<target>).
// Opt-in: unwrapping returns the live page without its annotations. Via opens only the sites of
// Hypothesis partners.
export const unwrapHypothesisVia = createPathUnwrapper({
  hosts: 'via.hypothes.is',
  prefix: prefixRegex,
})
