import type { TrackingPath } from '../types.js'

const amazonStoreHostRegex = /^(?:(?:www|smile|us)\.)?amazon\./

// `/ref=sr_1_9` at the end of a path, or before a session id as `/ref=sr_1_9/188-0656598-0612201`.
// A publisher's tag stays, `ref=shop-20`, `ref=ase_shop` or `ref=shop`: Amazon's own names hold a
// `_`, but for the five listed. So does a path with two refs, since a second run would cut again.
const amazonRefRegex =
  /\/ref=(?<!\/ref=[^/]*(?:\/[^/]*){0,2}\/ref=)(?!ase_)(?![\w.-]*-\d\d(?!\w))(?:nosim|dp-kindle-redirect|mes-dp|olp-opf-redir|sr\d*|[a-z\d.-]*_[\w.-]*)(?:\/\d{3}-\d{7}-\d{7})?\/?$/i

// The list or search a link was copied from, added to the path by the site it opens.
export const clickAttributionPaths: Array<TrackingPath> = [
  { brands: 'amazon', match: amazonStoreHostRegex, path: amazonRefRegex }, // Amazon stores
]
