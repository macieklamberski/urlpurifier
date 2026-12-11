import { createPathUnwrapper } from '../utils/factories.js'

// Stops before the path's first run of slashes with a host behind it, unless an encoded quote
// or angle bracket shows markup in the path, or the run follows a raw or encoded `:` or `=`, as a
// carried archive url or a query written into the path does. A later run may be the carried url's.
const gluedUrlRegex =
  /^(?!.*(?:%22|%3c|%3e))(?:\/[^/]+)*?(?<!:|=|%(?:25)?3[ad])(?=\/\/+(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\/)/i

// A protocol-relative url a site glued onto its own as text, on any host and any path
// (<host>//<target>), sometimes with a third slash or behind the site's directory, as uCoz writes.
// The browser reads the glued src as https.
// Opt-in: on an unknown host the url may be an argument to the page, not where it leads. A run of
// slashes may belong to the site's own path.
export const unwrapGenericPathCarrier = createPathUnwrapper({
  anyHost: true,
  prefix: gluedUrlRegex,
})
