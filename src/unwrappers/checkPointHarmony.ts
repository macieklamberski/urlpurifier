import { decodeBase64Url } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readParamTarget } from '../utils/targets.js'

const hosts = [
  'avanan.url-protection.com',
  'checkpoint.url-protection.com',
  'sonicwall.url-protection.com', // SonicWall's rebrand of the same gateway
]

// A region segment, such as /r01/.
const pathRegex = /^\/v1\/(?:r\d+\/)?url$/i
const v2Regex = /^\/v2\/(?:r\d+\/)?___(?<target>.+)___\.(?<signature>[\w+/=-]+)(?:[&?]|$)/i
// The signature holds 11 fields split by colons, and a last one of `T` means that the path of the
// target is enciphered, as `/hnC-fyqd` for `/cix-atly`.
const encipheredSignatureRegex = /^(?:[^:]*:){10}T$/
const starEscapeRegex = /\*(?<hex>[0-9a-f]{2})/gi

// Check Point Harmony Email link protection (checkpoint.url-protection.com/v1/url?o=<target>, and
// protect.checkpoint.com/v2/___<target>___.<signature>).
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapCheckPointHarmony = createUnwrapper({
  hosts: [...hosts, 'protect.checkpoint.com'],
  unwrap: (url, options) => {
    if (isFoldedHostOf(url, 'protect.checkpoint.com')) {
      // The v2 format writes a percent escape in the target's path as `*`, such as `*2F` for `%2F`.
      const pathname = url.pathname.replace(starEscapeRegex, '%$<hex>')
      const { target, signature } = v2Regex.exec(`${pathname}${url.search}`)?.groups ?? {}

      if (!signature || encipheredSignatureRegex.test(decodeBase64Url(signature) ?? '')) {
        return
      }

      return target
    }

    if (!pathRegex.test(url.pathname)) {
      return
    }

    return readParamTarget(url, 'o', options)
  },
})
