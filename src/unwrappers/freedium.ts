import { createPathUnwrapper } from '../utils/factories.js'

const prefixRegex = /^\/(?=https?(?::|%3A))/i

// Freedium proxy for Medium posts (freedium.cfd/<target>) and its mirror.
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapFreedium = createPathUnwrapper({
  hosts: ['freedium-mirror.cfd', 'freedium.cfd'],
  prefix: prefixRegex,
})
