import { createQueryUnwrapper } from '../utils/factories.js'

// linksynergy.jrs5.com and linksynergy.walmart.com sit on a merchant's own domain.
const hosts = ['click.linksynergy.com', 'linksynergy.jrs5.com', 'linksynergy.walmart.com']

// LinkSynergy (Rakuten) affiliate redirect on click.linksynergy.com and two merchant hosts:
// /deeplink?murl=<target>, /link?murl=<target> and /fs-bin/{click,stat}?RD_PARM1=<target>.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapLinksynergy = createQueryUnwrapper({
  shapes: [
    { hosts, path: ['/deeplink', '/link'], params: 'murl' },
    { hosts, path: ['/fs-bin/click', '/fs-bin/stat'], params: 'RD_PARM1' },
  ],
})
