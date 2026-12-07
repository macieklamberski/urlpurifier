import { createQueryUnwrapper, createUnwrapper, isFoldedHostOf } from '../utils.js'

const appPathRegex = /^\/app\/[\w-]+$/i

// `link` is the deep link the creator set. `ofl` is a desktop fallback page, which can be a
// generic landing page in place of the linked one, so it is read only when `link` is absent.
// See: https://firebase.google.com/docs/dynamic-links/create-manually.
const params = ['link', 'ofl']

const shortenerHosts = 'goo.gl'

const extractTarget = createQueryUnwrapper({
  domains: ['app.goo.gl', 'page.link'],
  path: '/',
  params,
})

// goo.gl itself is the URL shortener, so it matches exactly and only on /app/<name>.
const extractGooGlTarget = createQueryUnwrapper({
  hosts: shortenerHosts,
  params,
})

// Firebase Dynamic Links (<project>.page.link/?link=<canonical>&ofl=<fallback>), and the older
// goo.gl hosts (<name>.app.goo.gl/?link=<canonical> and goo.gl/app/<name>?link=<canonical>).
// A deeper path on page.link or app.goo.gl is a short link or another service, such as
// maps.app.goo.gl/<id>, and is left alone.
// Opt-in: unwrapping removes the click attribution.
export const unwrapFirebaseDynamicLinks = createUnwrapper({
  domains: ['goo.gl', 'page.link'],
  unwrap: (url) => {
    if (!isFoldedHostOf(url, shortenerHosts)) {
      return extractTarget(url)
    }

    // Every other goo.gl path is the URL shortener, which holds only an id.
    if (!appPathRegex.test(url.pathname)) {
      return
    }

    return extractGooGlTarget(url)
  },
})
