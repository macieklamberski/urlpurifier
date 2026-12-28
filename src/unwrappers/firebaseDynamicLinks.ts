import { createQueryUnwrapper } from '../utils/factories.js'

// `link` is the deep link the creator set. `ofl` is a desktop fallback page, which can be a
// generic landing page in place of the linked one, so it is read only when `link` is absent.
// See: https://firebase.google.com/docs/dynamic-links/create-manually.
const params = ['link', 'ofl']

// Firebase Dynamic Links (<project>.page.link/?link=<canonical>&ofl=<fallback>), and the older
// goo.gl hosts (<name>.app.goo.gl/?link=<canonical> and goo.gl/app/<name>?link=<canonical>).
// A deeper path on page.link or app.goo.gl is a short link or another service, such as
// maps.app.goo.gl/<id>, and is left alone.
// The service closed in 2025. Google's own hosts, such as maps.app.goo.gl, still redirect to the
// target.
export const unwrapFirebaseDynamicLinks = createQueryUnwrapper({
  shapes: [
    { domains: ['app.goo.gl', 'page.link'], path: '/', params },
    // goo.gl itself is the URL shortener, so it matches exactly and only on /app/<name>.
    { hosts: 'goo.gl', path: /^\/app\/[\w-]+$/i, params },
  ],
})
