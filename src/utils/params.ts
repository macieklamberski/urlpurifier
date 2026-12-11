import { decodeFormPart, decodePercent, getQueryParamValues } from 'trousse'

const unencodedTargetRegex = /^(?:https?:\/|\/\/|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+(?::\d+)?\/)/iu

// A raw `+` read as a space, or kept as a `+`, where a service reads it one way whatever the value.
export type PlusReading = 'space' | 'keep'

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
