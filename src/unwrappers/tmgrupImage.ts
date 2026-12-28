import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = [
  'ia.tmgrup.com.tr',
  'iaahbr.tmgrup.com.tr',
  'iaaspr.tmgrup.com.tr',
  'iaatv.tmgrup.com.tr',
  'iadsb.tmgrup.com.tr',
  'iaftm.tmgrup.com.tr',
  'iasbh.tmgrup.com.tr',
  'iatkv.tmgrup.com.tr',
  'iaysr.tmgrup.com.tr',
]

// Turkuvaz Media image resizer, one host per site, such as Sabah's
// (iasbh.tmgrup.com.tr/<hash>/<width>/<height>/<x>/<y>/<width>/<height>?u=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapTmgrupImage = createQueryUnwrapper({
  hosts,
  path: /^\/[\da-f]{6}(?:\/\d+){6}\/?$/i,
  params: 'u',
  ignoreLinkFragment: true,
})
