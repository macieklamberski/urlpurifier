import { createQueryUnwrapper } from '../utils/factories.js'

const params = ['pc', 'url']

// Rakuten Japan affiliate redirect (hb.afl.rakuten.co.jp/{hgc,ichiba}/<ids>/?pc=<target>,
// {pt.afl.rakuten.co.jp/c,mt.afl.rakuten.co.jp/mc}/<ids>/?url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapRakutenAffiliate = createQueryUnwrapper({
  // hbb.afl.rakuten.co.jp/hgb/ carries `pc` too, but as an `<img src>` banner whose `pc` is the
  // thumbnail, not a destination.
  shapes: [
    { hosts: 'hb.afl.rakuten.co.jp', path: /^\/(?:hgc|ichiba)\//i, params },
    { hosts: 'pt.afl.rakuten.co.jp', path: /^\/c\//i, params },
    { hosts: 'mt.afl.rakuten.co.jp', path: /^\/mc\//i, params },
  ],
})
