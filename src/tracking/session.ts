import type { TrackingParam } from '../types.js'

// Classic ASP names its session cookie with eight random letters after the prefix.
const aspSessionIdRegex = /^aspsessionid[a-z]{8}$/

// A short `sid` selects content, as in `/rss?sid=46551`. So does a long one with a capital, such as
// WordFly's link id or the id of a Yandex map, and few session ids hold one. A value pasted with a
// second `?` keeps it at the end.
const sessionIdValueRegex = /^(?=[a-z]*\d)[0-9a-z]{26,}(?:\?|$)/

// An iContact click url signs `cfid` in `vh` and answers 404 without it.
const exceptCfidHostRegex = /^(?!(?:.+\.)?icptrack\.com$)/

// Server session ids, which never change what the page shows.
export const sessionIdParams: Array<TrackingParam> = [
  'phpsessid', // PHP
  'jsessionid', // Java servlet containers
  aspSessionIdRegex, // Classic ASP
  { name: 'cfid', hosts: exceptCfidHostRegex }, // ColdFusion
  'cftoken', // ColdFusion
  { name: 'sid', value: sessionIdValueRegex }, // Generic session id
  'corrid', // OpenTable and Microsoft Office
]
