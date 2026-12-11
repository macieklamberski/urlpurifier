import { decodeBase64 } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// XenGenTr external link redirect add-on for XenForo, on each forum's own host
// (<host>/yonlendirme?to=<base64>). The to param is a base64-encoded target URL.
export const unwrapXengentr = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'yonlendirme',
  path: '/yonlendirme',
  params: 'to',
  decode: decodeBase64,
  requireHttp: true,
})
