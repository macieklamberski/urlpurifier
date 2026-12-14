import { decodeFormPart, decodePercent, getFragmentParamValues, getQueryParamValues } from 'trousse'
import type { PlusReading } from '../types.js'

const unencodedTargetRegex = /^(?:https?:\/|\/\/|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+(?::\d+)?\/)/iu

// A raw query param value decoded as `URLSearchParams` does, except that a malformed escape stays
// as written, and a `+` stays in an unencoded target, as in `wgtarget=https://example.com/a+b/`,
// which `URLSearchParams` reads as a space. Form encoding escapes `/`, so a target whose scheme,
// `//` or host is followed by a raw `/` was not form-encoded. `plus` overrides that guess.
export const decodeParamValue = (raw: string, plus?: PlusReading): string => {
  const isSpace = plus ? plus === 'space' : !unencodedTargetRegex.test(raw)

  if (isSpace) {
    return decodeFormPart(raw)
  }

  return decodePercent(raw)
}

// Every value of a query param, in order, its name in any case, decoded by `decodeParamValue`.
export const getParamValues = (url: URL, name: string, plus?: PlusReading): Array<string> => {
  const raws = getQueryParamValues(url, name, { decodeValues: false, preserveEmptyValues: true })

  return raws.map((raw) => decodeParamValue(raw, plus))
}

// Every value of a param in the link's fragment, as `getParamValues` reads the query. A raw `#`
// inside the fragment ends its params.
export const getFragmentValues = (url: URL, name: string, plus?: PlusReading): Array<string> => {
  const fragment = url.hash.slice(1).split('#', 1)[0]
  const raws = getFragmentParamValues(fragment, name, {
    decodeValues: false,
    preserveEmptyValues: true,
  })

  return raws.map((raw) => decodeParamValue(raw, plus))
}
