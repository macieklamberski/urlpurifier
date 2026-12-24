import { getQueryParam } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = [
  'click.infospace.com',
  'ccs.infospace.com',
  'cs.infospace.com',
  'dsclick.infospace.com',
  'ccs.dogpile.com',
  'cs.dogpile.com',
  'ccs.webcrawler.com',
]

const path = '/ClickHandler.ashx'

// `encp` holds the click's own query percent-encoded, with the target in its `ru`.
const decodeQuery = (value: string): string | undefined => {
  return getQueryParam(value, 'ru')
}

// InfoSpace metasearch result click behind Dogpile, WebCrawler and others
// (click.infospace.com/ClickHandler.ashx?du=<display url>&ru=<target> or ?encp=<encoded query>).
// `du` is only the display url, sometimes without a scheme, so `ru` is read.
export const unwrapInfospace = createQueryUnwrapper({
  shapes: [
    { hosts, path, params: 'ru' },
    { hosts, path, params: 'encp', decode: decodeQuery },
  ],
})
