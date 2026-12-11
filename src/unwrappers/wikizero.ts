import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// WikiZero Wikipedia mirror proxy (www.wikizero.biz/index.php?q=<base64url>). The q param is a
// base64url-encoded Wikipedia URL without padding.
// Opt-in: unwrapping returns the live page, not the copy. The mirror serves Wikipedia where the
// reader may not reach it directly.
export const unwrapWikizero = createQueryUnwrapper({
  hosts: ['wikizero.biz', 'wikizero.net', 'wikizeroo.com', 'wikizeroo.net', 'wikizeroo.org'],
  path: '/index.php',
  params: ['q'],
  decode: decodeBase64Url,
})
