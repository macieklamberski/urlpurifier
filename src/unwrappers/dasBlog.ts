import { createQueryUnwrapper } from '../utils/factories.js'

// The click-through counter at the blog root or under one blog folder.
const pathRegex = /^(?:\/[^/]+)?\/ct\.ashx$/i

// dasBlog click-through counter, on each blog's own host (<host>/[<blog>/]ct.ashx?id=<guid>&
// url=<target>).
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapDasBlog = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'ct.ashx',
  path: pathRegex,
  params: 'url',
  // A nested unencoded counter repeats `url`, and the first value is the inner counter cut short.
  index: -1,
  requireHttp: true,
})
