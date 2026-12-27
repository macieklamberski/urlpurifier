import { isAnyOf, isHostOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, resolvePathTarget } from '../utils/targets.js'

const amazonPathRegex = /^\/x\/c\/[^/]+\/(?<target>https?:\/\/.+)$/i
const storeRedirectPathRegex = /^\/gp\/redirect\.html(?:\/ref=.+)?$/i
const sponsoredRedirectPathRegex = /^\/gp\/slredirect\/picassoRedirect\.html(?:\/ref=.+)?$/i

const storePrefixRegex = /^(?:(?:www|smile|affiliate-program)\.)?amazon\./
const emailRedirectPaths = ['/gp/r.html', '/gp/f.html']

// Amazon affiliate click tracker (aax-<region>.amazon-adsystem.com and aax-us-iad.amazon.com,
// /x/c/<id>/<target>) and store redirects on amazon.<tld>:
// /gp/redirect.html[/ref=<ref>]?location=<target>, /exec/obidos/redirect?path=<target>, /gp/r.html
// and /gp/f.html?U=<target>, /gp/slredirect/picassoRedirect.html[/ref=<ref>]?url=<target>.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapAmazonAffiliate = createUnwrapper({
  brands: 'amazon',
  subdomains: 'amazon-adsystem.com',
  match: [storePrefixRegex, /^(?:aax(?:-[a-z]+)*\.amazon-adsystem\.com|aax-us-iad\.amazon\.com)$/],
  unwrap: (url, options) => {
    if (isHostOf(url, storePrefixRegex)) {
      let target: string | undefined

      if (storeRedirectPathRegex.test(url.pathname)) {
        target = readParamTarget(url, 'location', options)
      }

      if (isAnyOf(url.pathname, '/exec/obidos/redirect')) {
        target = readParamTarget(url, 'path', options)
      }

      if (isAnyOf(url.pathname, emailRedirectPaths)) {
        target = readParamTarget(url, 'U', options)
      }

      if (sponsoredRedirectPathRegex.test(url.pathname)) {
        target = readParamTarget(url, 'url', options)
      }

      return target
    }

    const match = amazonPathRegex.exec(url.pathname)

    if (!match?.groups) {
      return
    }

    return resolvePathTarget(url, match.groups.target)
  },
})
