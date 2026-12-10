import { createPathUnwrapper } from '../pathTarget.js'

// A 14-digit timestamp after the replay prefix.
const prefixRegex = /^\/wayback\/\d{14}\//i

// Arquivo.pt, the Portuguese web archive, snapshot (arquivo.pt/wayback/<timestamp>/<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapArquivo = createPathUnwrapper({
  hosts: 'arquivo.pt',
  prefix: prefixRegex,
  scheme: 'http', // The replay forwards a target stored with no scheme to its http url
})
