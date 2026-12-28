import { isIpAddress } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// Google Translate's older translated frame on the address of a Google server
// (209.85.135.104/translate_c?u=<target>). The address, the path and an http `u` are the guard.
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapGoogleTranslateFrame = createQueryUnwrapper({
  anyHost: true,
  match: isIpAddress,
  path: '/translate_c',
  lastSegment: 'translate_c',
  params: 'u',
})
