import type { TrackingPath } from '../types.js'

const amazonStoreHostRegex = /^(?:(?:www|smile|us)\.)?amazon\./

// `/ref=sr_1_9` at the end of a path, or before a session id as `/ref=sr_1_9/188-0656598-0612201`.
// A link keeps it when the name is a publisher's tag, `ref=shop-20` or `ref=ase_shop-20`, or when
// the path already holds a `/ref=`, since cutting one would leave the other for a second run.
const amazonRefRegex =
  /\/ref=(?<!\/ref=[^/]*(?:\/[^/]*)?\/ref=)(?!ase_)(?![\w.-]*-\d\d(?!\w))[\w.-]+(?:\/\d{3}-\d{7}-\d{7})?\/?$/i

// The list or search a link was copied from, added to the path by the site it opens.
export const clickAttributionPaths: Array<TrackingPath> = [
  { brands: 'amazon', match: amazonStoreHostRegex, path: amazonRefRegex }, // Amazon stores
]
