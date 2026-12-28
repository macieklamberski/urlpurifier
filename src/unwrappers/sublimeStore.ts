import { createQueryUnwrapper } from '../utils/factories.js'

// Sublimestore affiliate counter (f001.sublimestore.jp/trace.php?aid=<affiliate>&rd=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapSublimeStore = createQueryUnwrapper({
  hosts: ['f001.sublimestore.jp', 'f002.sublimestore.jp'],
  path: '/trace.php',
  params: 'rd',
})
