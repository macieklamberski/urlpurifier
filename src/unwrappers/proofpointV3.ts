import { decodeBase64Url } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'

// A service that rewrites the link's query, such as govdelivery adding its own, escapes the `;` and
// `!` that close the mangled url as `%3B` and `%21`. The replacements stop at the next `__;`, or a
// path full of them is reread to its end from each one, which takes quadratic time.
const v3PathRegex = /^\/v3\/__(?<encoded>.+)__(?:;|%3B)(?<replacements>(?:(?!__;)[^!%])*)(?:!|%21)/i
const escapedMarkerRegex = /%2A/gi

const v3Hosts = ['urldefense.com', 'urldefense.proofpoint.com', 'urldefense.us']

const utf8Encoder = new TextEncoder()

const getUtf8ByteLength = (value: string): number => {
  return utf8Encoder.encode(value).length
}

// `**X` runs replace a fixed byte count: A=2, B=3, ... `_`=65.
const runLengthAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

const decodeReplacements = (mangled: string, replacementBase64: string): string | undefined => {
  if (replacementBase64.length === 0) {
    return mangled
  }

  const replacement = decodeBase64Url(replacementBase64)

  if (replacement === undefined) {
    return
  }

  const replacementChars = Array.from(replacement)
  const result: Array<string> = []
  const markerRegex = /(?<!\*)\*(?!\*)|\*{2}[A-Za-z0-9\-_]/g

  let lastIndex = 0
  let replacementIndex = 0
  let savedBytes = 0
  let match: RegExpExecArray | null

  match = markerRegex.exec(mangled)
  while (match !== null) {
    result.push(mangled.slice(lastIndex, match.index))

    if (match[0] === '*') {
      const next = replacementChars[replacementIndex]
      if (next === undefined) {
        return
      }
      result.push(next)
      replacementIndex += 1
    } else {
      let bytesToReplace = runLengthAlphabet.indexOf(match[0][2]) + 2
      if (savedBytes !== 0) {
        bytesToReplace += savedBytes
        savedBytes = 0
      }

      let bytesConsumed = 0
      while (bytesConsumed < bytesToReplace) {
        const next = replacementChars[replacementIndex]
        if (next === undefined) {
          return
        }
        result.push(next)
        replacementIndex += 1
        bytesConsumed += getUtf8ByteLength(next)

        if (replacementIndex < replacementChars.length) {
          const peekSize = getUtf8ByteLength(replacementChars[replacementIndex])
          if (peekSize > bytesToReplace - bytesConsumed) {
            savedBytes = bytesToReplace - bytesConsumed
            bytesConsumed += savedBytes
          }
        }
      }
    }

    lastIndex = match.index + match[0].length
    match = markerRegex.exec(mangled)
  }

  result.push(mangled.slice(lastIndex))

  return result.join('')
}

// Proofpoint URLDefense v3 (urldefense.com/v3/__<mangled>__;<b64>!!<sig>$).
// `*` and `**X` runs in the mangled URL are restored from the base64 segment.
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapProofpointV3 = createUnwrapper({
  hosts: v3Hosts,
  unwrap: (url) => {
    const match = v3PathRegex.exec(`${url.pathname}${url.search}`)
    if (!match?.groups) {
      return
    }

    // A rewritten query escapes the `*` markers along with the delimiters, and a raw `%` never
    // survives Proofpoint's own encoding, so `%2A` is always a marker.
    const target = decodeReplacements(
      match.groups.encoded.replace(escapedMarkerRegex, '*'),
      match.groups.replacements,
    )

    if (target) {
      return target
    }
  },
})
