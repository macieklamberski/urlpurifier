import { readPathTarget } from '../pathTarget.js'
import { createUnwrapper } from '../utils.js'

// Stops before the path's first run of slashes when a host, with or without a port, follows it.
// A run after `:` belongs to a url carried in the path, such as a web archive's, and a run after
// `=` to a query written into the path, as in `post.html&media=//cdn.example/a.jpg`, so both stay,
// also with the `:` or `=` percent-encoded once or twice. A later run is never read, since it may
// belong to the carried url.
const gluedUrlRegex =
  /^(?:\/[^/]+)*?(?<!:|=|%(?:25)?3[ad])(?=\/\/+(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\/)/i

// An encoded quote or angle bracket in the path means markup written into it, such as
// `%3Cscript%20src=%22//host/x.js%22`, where the glued url runs into the markup.
const encodedMarkupRegex = /%22|%3c|%3e/i

// A protocol-relative url a site glued onto its own as text, on any host and any path
// (<host>//<target>), sometimes with a third slash or behind the site's directory, as uCoz writes.
// The browser reads the glued src as https.
// Opt-in: on an unknown host the url may be an argument to the page, not where it leads. A run of
// slashes may belong to the site's own path.
export const unwrapGenericPathCarrier = createUnwrapper({
  anyHost: true,
  unwrap: (url) => {
    if (encodedMarkupRegex.test(url.pathname)) {
      return
    }

    const target = readPathTarget(url, gluedUrlRegex)

    if (!target) {
      return
    }

    return target
  },
})
