import { parseUrl, stripWww } from 'trousse'
import type { TrackingParam, TrackingValueTest } from '../types.js'

// A `ref` value with a url delimiter or whitespace is more than a host: `example.com/page` would
// parse to the hostname `example.com`.
const refDelimitersRegex = /[\s/?#\\:@]/

// A hex `preview`, as `preview=1`, is a draft flag. A word such as `preview=inline` picks a card
// layout and stays, and so do an empty `preview=` and a word of hex letters, as `preview=face`.
const hexValueRegex = /^[a-f]*\d[0-9a-f]*$/i

// A cache buster is hex with a digit, a fraction such as `1782597425.17810722` or `0.1538`, or
// empty, which selects nothing. A word stays: `ts=posts` picks a comments feed's type, `ts=feed`
// is hex letters only, and `cb=googleTranslateElementInit` names a JSONP callback.
const cacheBusterValueRegex = /^(?:[a-f]*\d[0-9a-f]*|\d+\.\d+)?$/i

// `random=true` asks for a random pick, such as Bear Blog's Random page. Any other word is a token.
const exceptFlagRegex = /^(?!(?:true|yes|on)$)/i

// A `timestamp` of up to six digits, as `timestamp=2493.0`, is the second a video starts at.
const timestampValueRegex = /^(?!\d{1,6}(?:\.\d+)?$)/

// `ts` is no cache buster on these hosts: an Alibaba DirectMail click url answers 400 without it,
// and a Zara image url and a Glue Up click url, which signs it in `ps`, 404.
const exceptTsHostRegex =
  /^(?!(?:(?:www\.)?(?:dm-cn\.aliyuncs\.com|static\.zara\.net)|(?:.+\.)?glueup\.com)$)/

// A `ref` holding the URL's own host is Ghost's self-referral, `?ref=example.com` on example.com.
// With any other value `ref` is often a real referral target.
const isSelfReferral: TrackingValueTest = (value, host) => {
  if (refDelimitersRegex.test(value)) {
    return false
  }

  // The URL parser gives `url.hostname` in lowercase Punycode, so `ref` goes through the same
  // host parsing: `?ref=bücher.example` names `xn--bcher-kva.example`.
  // biome-ignore lint/plugin/noUrlHookBypass: The value is parsed as a host to compare, never read as a url.
  const refUrl = parseUrl(`http://${value}`)

  if (!refUrl) {
    return false
  }

  return stripWww(refUrl.hostname) === host
}

// Cache busters, previews and redirect leftovers. Stripping them costs nobody anything.
export const housekeepingParams: Array<TrackingParam> = [
  // Google Search Results.
  'usqp', // AMP cache serving artifact.

  // Yahoo / Yandex.
  'guccounter', // Yahoo/Verizon consent redirect counter.
  'guce_referrer', // Yahoo/Verizon consent redirect referrer URL.
  'guce_referrer_sig', // Yahoo/Verizon consent redirect referrer signature.

  // WordPress. Safe in feed context: feeds only serve published content, never drafts.
  'doing_wp_cron', // Triggers WP scheduled tasks. Feeds ignore this.
  { name: 'preview', value: hexValueRegex }, // Enables draft preview. Feeds never include drafts.
  'preview_id', // Post ID for preview. Feeds never include drafts.
  'preview_nonce', // Security token for preview. Feeds never include drafts.
  'replytocom', // Comment reply form positioning. Feeds have no comments.
  'cn-reloaded', // Page reload after the consent notice of the Cookie Notice plugin.

  // Cache busters.
  { name: '_', value: cacheBusterValueRegex }, // jQuery/generic timestamp cache buster.
  { name: 'timestamp', value: timestampValueRegex }, // Generic timestamp.
  { name: 'ts', value: cacheBusterValueRegex, hosts: exceptTsHostRegex }, // Timestamp shorthand.
  { name: 'cb', value: cacheBusterValueRegex }, // Cache buster shorthand.
  { name: 'cb', hosts: ['prod.cdn.everyaction.com'] }, // EveryAction email archive, base64 epoch ms.
  'cachebuster', // Generic cache buster.
  // 'cHash', // TYPO3 security hash. Required for TYPO3 pages to render.
  'nocache', // Force bypass cache.
  { name: 'rand', value: exceptFlagRegex }, // Random value.
  { name: 'random', value: exceptFlagRegex }, // Random value.
  'sbdcrw', // Unknown cache buster.
  'forceByPassCache', // Force cache bypass.
  'sucurianticache', // Sucuri CDN cache bypass.
  'cleancache', // Force cache clear.
  'rebuildcache', // Force cache rebuild.
  'kontrol_health_check_timestamp', // Kontrol health monitoring.

  // A/B testing.
  // 'userab', // A/B test variant. May affect which content is served.

  // Adobe Target.
  'at_preview_index', // Preview index.
  'at_preview_token', // Preview token.
  'at_preview_listed_activities_only', // Preview of the listed activities alone.
  'at_preview_evaluate_as_true_audience_ids', // Audiences a preview treats as matched.

  // Reader apps.
  '__readwiseLocation', // Readwise Reader position tracking.

  // Ghost.
  { name: 'ref', value: isSelfReferral }, // Self-referral naming the url's own host.
]
