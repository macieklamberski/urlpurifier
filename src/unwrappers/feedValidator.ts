import { createQueryUnwrapper } from '../utils/factories.js'

// FeedValidator.org result page (feedvalidator.org/check.cgi?url=<feed>, also /check, and on www.
// and beta.), and its copies on www.atomenabled.org/feedvalidator/ and
// feeds.archive.org/validator/.
// Opt-in: unwrapping returns the feed the tool was given, not the tool's view of it.
export const unwrapFeedValidator = createQueryUnwrapper({
  ignoreLinkFragment: true,
  // The validator's own rewrite serves `check` as `check.cgi`, on every copy of it.
  shapes: [
    {
      hosts: ['feedvalidator.org', 'beta.feedvalidator.org'],
      path: /^\/check(?:\.cgi)?$/i,
      params: 'url',
    },
    { hosts: 'atomenabled.org', path: /^\/feedvalidator\/check(?:\.cgi)?$/i, params: 'url' },
    { hosts: 'feeds.archive.org', path: /^\/validator\/check(?:\.cgi)?$/i, params: 'url' },
  ],
})
