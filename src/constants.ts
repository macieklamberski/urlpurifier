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

// The parts of a Thumbor image path, regex sources a module joins into its own regex with
// `new RegExp`: the signature, the options with a slash after each, and the opening of a source
// with its scheme or, without one, its host. A filter that draws on the picture is no option.
// See: https://thumbor.readthedocs.io/en/latest/usage.html.
export const thumborSignaturePattern = String.raw`[\w-]{27}(?:=|%3d)`

const thumborSizePattern = String.raw`(?:-?\d*|orig)x(?:-?\d*|orig)(?:(?::|%3a)\d+x\d+)?`
const thumborFiltersPattern = String.raw`filters(?::|%3a)(?![^/]*(?:watermark|text|frame)(?:\(|%28))[^/]*`

export const thumborOptionsPattern = `(?:(?:trim[^/]*|(?:adaptive-)?(?:full-)?fit-in|${thumborSizePattern}|top|middle|bottom|left|center|right|smart|${thumborFiltersPattern})/)*`
export const thumborSourcePattern = String.raw`(?:${encodedSchemePattern}|(?:[a-z\d-]+\.)+[a-z]{2,}/)`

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
