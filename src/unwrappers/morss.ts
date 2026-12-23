import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const optionsRegex = /^\/:(?<options>[^/]*)\//
// morss reads one option segment, so a second `:` segment is part of the target and 404s.
const targetPrefixRegex = /^\/(?::[^/]*\/)?(?!:)/

// morss full-text feed proxy ([www.]morss.it/[:<options>/]<feed>, the feed raw, with or without its
// scheme).
// Opt-in: unwrapping returns the feed the tool was given, not the tool's view of it.
export const unwrapMorss = createUnwrapper({
  hosts: 'morss.it',
  unwrap: (url, options) => {
    const tool = optionsRegex.exec(url.pathname)?.groups?.options ?? ''

    // The `items` option builds a feed out of an html page, so the target is a page, not a feed.
    if (tool.split(':').some((option) => isAnyOf(option.split('=')[0], 'items'))) {
      return
    }

    // morss fetches a target without a scheme over http.
    return readPathTarget(url, targetPrefixRegex, { ...options, scheme: 'http' })
  },
})
