import { base64UrlCharPattern } from '../constants.js'
import type { TrackingParam } from '../types.js'

// A SHA-256 digest in base64url. A plain `st=1` or `st=news` is no signature.
const stSignatureRegex = new RegExp(`^${base64UrlCharPattern}{43}$`)

// These gateways write the target raw between underscores and sign it, so the target's query reads
// as the link's own, and the gateway refuses the link with any of it gone.
export const signedTargetRegexes: Array<RegExp> = [
  /^\/v3\/__.+__(?:;|%3b)[^!%;]*(?:!|%21)/i, // Proofpoint URL Defense
  /^\/v2\/(?:r\d+\/)?___.+___\.[\w+/=-]/i, // Check Point Harmony Email
]

// These params strip nothing. Each one keeps its url's whole query, since a signature covers the
// other params, and a server rejects the url with any of them gone.
export const signatureParams: Array<TrackingParam> = [
  'sig', // Generic CDN and redirect signature
  'signature', // CloudFront, AWS Signature Version 2
  'x-amz-signature', // AWS Signature Version 4 presigned url
  'x-goog-signature', // Google Cloud Storage V4 signed url
  { name: 'st', value: stSignatureRegex }, // Image CDN, answers 403 without the `ts` it signs
]
