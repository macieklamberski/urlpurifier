import { base64UrlCharPattern } from '../constants.js'
import type { TrackingParam } from '../types.js'

// A SHA-256 digest in base64url. A plain `st=1` or `st=news` is no signature.
const stSignatureRegex = new RegExp(`^${base64UrlCharPattern}{43}$`)

// These params strip nothing. Each one keeps its url's whole query, since a signature covers the
// other params, and a server rejects the url with any of them gone.
export const signatureParams: Array<TrackingParam> = [
  'sig', // Generic CDN and redirect signature
  'signature', // CloudFront, AWS Signature Version 2
  'x-amz-signature', // AWS Signature Version 4 presigned url
  'x-goog-signature', // Google Cloud Storage V4 signed url
  { name: 'st', value: stSignatureRegex }, // Image CDN, answers 403 without the `ts` it signs
]
