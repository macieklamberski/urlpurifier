// A regex source a module joins into its own regex with `new RegExp`: an http scheme with its
// colon raw or percent-encoded once or twice.
export const encodedSchemePattern = 'https?(?::|%(?:25)?3a)'

// A regex source a module joins into its own regex with `new RegExp`: one character of a base64url
// token.
export const base64UrlCharPattern = String.raw`[\w-]`

// A regex source a module joins into its own regex with `new RegExp`: a 32-digit hex id, such as an
// MD5 hash.
export const hexIdPattern = '[0-9a-f]{32}'

// A regex source a module joins into its own regex with `new RegExp`: a uuid, 36 hex digits and
// hyphens in any order.
export const uuidPattern = '[0-9a-f-]{36}'

export const httpSchemeRegex = /^https?:/i
export const httpTargetRegex = /^https?:\/\//i
export const controlCharactersRegex = /[\p{Cc}\u2028\u2029]/u

// The hosts of a site whose params sit in more than one tracking list.
export const facebookHostRegex = /(?:^|\.)facebook\.com$/
export const linkedinHostRegex = /(?:^|\.)linkedin\.com$/
export const youtubeHostRegex = /(?:^|\.)(?:youtube(?:-nocookie)?\.com|youtu\.be)$/

export const redditHosts = ['reddit.com', 'old.reddit.com']
export const threadsHosts = ['threads.com', 'threads.net']
export const xHosts = ['twitter.com', 'mobile.twitter.com', 'x.com']
