import { decodePercent } from 'trousse'
import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { decodePathTarget, isEncodedPathTarget, restoreScheme } from '../utils/targets.js'

const hosts = [
  'web.archive.org',
  'wayback.archive.org',
  'web-beta.archive.org',
  'web-wp.archive.org',
  'web-old.archive.org',
  'classic-web.archive.org',
  'archive.org',
  'waybackmachine.org',
  'webcf.waybackmachine.org',
]

const replayHosts = ['web.archive.org', 'replay.web.archive.org', 'replay.waybackmachine.org']

// What follows a timestamp: the wildcard for its calendar, or a replay modifier, such as `id_` for
// the original bytes or `im_`, `js_` and `cs_` for an archived image, script or stylesheet.
const suffix = String.raw`(?:\*|(?:id|if|mp|fw|oe|im|js|cs)_)?`
const snapshot = String.raw`\d{14}${suffix}`
// Behind `/web/`, Wayback also takes `*` alone for the calendar, and a date cut short, such as a
// year, for the snapshot closest to it.
const date = String.raw`(?:\*|\d{1,14}${suffix})`
// An Archive-It collection id, an organization id or `all`.
const collection = String.raw`(?:\d+|org-\d+|all)`

// With no timestamp, the target follows `/web/` directly and Wayback serves its latest snapshot.
const pathRegex = new RegExp(`^/web/(?:${date}/)?(?<target>.+)$`, 'i')
// Without `/web/`, Wayback answers 404 to a year alone, such as `/2012/<target>`.
const replayPathRegex = new RegExp(`^/(?:\\d{0,13}\\*|${snapshot})/(?<target>.+)$`, 'i')
// Wayback reads a target with no date only behind a scheme with both its slashes.
const rootPathRegex = new RegExp(`^/(?<target>${encodedSchemePattern}(?:/|%(?:25)?2f){2}.+)$`, 'i')
const archiveItPathRegex = new RegExp(`^/${collection}/${snapshot}/(?<target>.+)$`, 'i')
// `_embed/` captures an image or script the page at the url loads.
const savePathRegex = /^\/save\/(?:_embed\/)?(?<target>.+)$/i
const scholarPathRegex = /^\/work\/[a-z0-9]+\/access\/wayback\/(?<target>.+)$/i
const prefixListRegex = /\*(?!\/)/
const calendarPathRegex = /^\/(?:web\/)?\d*\*\//i
// A dot in the first segment tells a host from Wayback's own paths, such as `/web/diff/`, except
// its own pages `/web/form-submit.jsp` and `archive.org/web/web.php`, and a relative image
// snapshot such as `/web/<timestamp>im_/photo.jpg`.
const schemelessRegex = /^(?![^/]*\.(?:jsp|php|jpg)(?:\/|$))[^/]*\./i

// Web Archive snapshot wrapper (web.archive.org/web/<timestamp>[<modifier>]/<target>), also served
// from wayback, web-beta, web-wp, web-old and classic-web.archive.org, from archive.org itself and
// from the old www and webcf.waybackmachine.org domain, the latest snapshot
// (web.archive.org/web/<target> or web.archive.org/<target>), the snapshot closest to a partial
// date (web.archive.org/web/<date>[<modifier>]/<target>), the capture calendar
// (web.archive.org/[web/][<date>]*/<target>), the replay path
// (replay.web.archive.org/<timestamp>/<target>, also on web.archive.org and
// replay.waybackmachine.org), the Save Page Now link (web.archive.org/save/[_embed/]<target>),
// which redirects to a new snapshot, Archive-It collections
// (wayback.archive-it.org/<collection or all>/<timestamp>[<modifier>]/<target>), and the Scholar
// access link (scholar.archive.org/work/<id>/access/wayback/<target>), which redirects to a Wayback
// snapshot. Each but web.archive.org/<target> may carry an http target with no scheme, as in
// `/web/<timestamp>/example.com/`.
// Opt-in: unwrapping returns the live page, not the copy. Opt in by passing a custom unwrappers
// array.
export const unwrapWebArchive = createUnwrapper({
  hosts: [...hosts, ...replayHosts, 'wayback.archive-it.org', 'scholar.archive.org'],
  unwrap: (url, options) => {
    let match: RegExpMatchArray | null = null

    if (isFoldedHostOf(url, hosts)) {
      match = pathRegex.exec(url.pathname)
    }

    if (!match && isFoldedHostOf(url, replayHosts)) {
      match = replayPathRegex.exec(url.pathname)
    }

    if (!match && isFoldedHostOf(url, 'web.archive.org')) {
      match = savePathRegex.exec(url.pathname) ?? rootPathRegex.exec(url.pathname)
    }

    if (isFoldedHostOf(url, 'wayback.archive-it.org')) {
      match = archiveItPathRegex.exec(url.pathname)
    }

    if (isFoldedHostOf(url, 'scholar.archive.org')) {
      match = scholarPathRegex.exec(url.pathname)
    }

    if (!match?.groups) {
      return
    }

    // Wayback decodes a raw target's escapes, such as `%23` before its fragment. An encoded target
    // holds its own query, so the snapshot url's is Wayback's.
    const isEncoded = isEncodedPathTarget(match.groups.target)
    const path = isEncoded
      ? decodePathTarget(match.groups.target)
      : decodePercent(match.groups.target)
    const target = isEncoded ? path : `${path}${url.search}`

    // A star in a calendar's target lists every address under it and names no page, unless a slash
    // follows it, as in a nested calendar.
    if (prefixListRegex.test(target) && calendarPathRegex.test(url.pathname)) {
      return
    }

    // Wayback answers a target with no scheme with its http snapshot.
    if (schemelessRegex.test(path)) {
      return restoreScheme(target, 'http', options)
    }

    return target
  },
})
