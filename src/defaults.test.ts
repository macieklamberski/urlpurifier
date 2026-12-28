import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { Glob } from 'bun'
import { repairUrl, resolveUrl } from 'trousse'
import * as deprecated from './deprecated.js'
import * as urlpurifier from './exports/index.js'
import type { RepairUrlFn, ResolveUrlFn, UrlUnwrapper } from './types.js'

const exportEntries: Array<[string, unknown]> = Object.entries(urlpurifier)

const exportedUnwrappers = exportEntries.filter(([name]) => {
  return name.startsWith('unwrap') && name !== 'unwrapUrl' && !(name in deprecated)
})

const getNames = (unwrappers: Array<unknown>): Array<string> => {
  return exportedUnwrappers
    .filter(([, unwrapper]) => unwrappers.includes(unwrapper))
    .map(([name]) => name)
}

const categories = [
  urlpurifier.searchClickUnwrappers,
  urlpurifier.linkShimUnwrappers,
  urlpurifier.closedServiceUnwrappers,
  urlpurifier.consentPageUnwrappers,
  urlpurifier.pressReleaseUnwrappers,
  urlpurifier.signInShimUnwrappers,
  urlpurifier.securityGatewayUnwrappers,
  urlpurifier.emailTrackingUnwrappers,
  urlpurifier.affiliateUnwrappers,
  urlpurifier.advertisingUnwrappers,
  urlpurifier.clickCounterUnwrappers,
  urlpurifier.downloadMeasurementUnwrappers,
  urlpurifier.archiveProxyUnwrappers,
  urlpurifier.documentViewerUnwrappers,
  urlpurifier.imageProxyUnwrappers,
  urlpurifier.embedProxyUnwrappers,
  urlpurifier.embedApiUnwrappers,
  urlpurifier.shareIntentUnwrappers,
  urlpurifier.subscribeIntentUnwrappers,
  urlpurifier.feedToolUnwrappers,
  urlpurifier.genericCarrierUnwrappers,
]

// The share and subscribe links among the services that have shut down.
const closedIntentUnwrappers = [
  urlpurifier.unwrapDiggReader,
  urlpurifier.unwrapFeedburnerEmailFlare,
  urlpurifier.unwrapFlattrSubmit,
  urlpurifier.unwrapFurl,
  urlpurifier.unwrapGoogleBookmarks,
  urlpurifier.unwrapGoogleBuzz,
  urlpurifier.unwrapGooglePlusShare,
  urlpurifier.unwrapGooglePodcasts,
  urlpurifier.unwrapGoogleReader,
  urlpurifier.unwrapGoogleReaderShare,
  urlpurifier.unwrapLivedoorReader,
  urlpurifier.unwrapMixx,
  urlpurifier.unwrapMyAolFeeds,
  urlpurifier.unwrapMyspaceShare,
  urlpurifier.unwrapNewsvine,
  urlpurifier.unwrapPageflakes,
  urlpurifier.unwrapPingFm,
  urlpurifier.unwrapPocketSave,
  urlpurifier.unwrapWindowsLiveShare,
  urlpurifier.unwrapYahooBookmarks,
]

// A share, subscribe or feed tool link opens a page that reads only the query.
const intentCategories = [
  closedIntentUnwrappers,
  urlpurifier.shareIntentUnwrappers,
  urlpurifier.subscribeIntentUnwrappers,
  urlpurifier.feedToolUnwrappers,
]

const fixtureUrlRegex = /https?:\/\/[^\s'"`<>\\]+/g
const fragmentRegex = /(?:#.*)?$/

const readFixtureUrls = (): Array<string> => {
  const urls: Array<string> = []
  // The glob yields files in filesystem order, which differs between machines.
  const testFiles = [
    ...new Glob('unwrappers/*.test.ts').scanSync({ cwd: import.meta.dirname, absolute: true }),
  ].sort((a, b) => a.localeCompare(b))

  for (const file of testFiles) {
    for (const [href] of readFileSync(file, 'utf8').matchAll(fixtureUrlRegex)) {
      if (href.includes('#') || href.includes('${') || !URL.canParse(href)) {
        continue
      }

      urls.push(href)
    }
  }

  return [...new Set(urls)]
}

describe('defaultUnwrappers', () => {
  it('should hold exactly the default set', () => {
    const expected = [
      'unwrap4pda',
      'unwrap5chJump',
      'unwrapAboutCom',
      'unwrapAffilinet',
      'unwrapAliyun',
      'unwrapAllblog',
      'unwrapAmpCache',
      'unwrapAnonymTo',
      'unwrapArxiv',
      'unwrapAsk',
      'unwrapBabyblog',
      'unwrapBaiduImage',
      'unwrapBale',
      'unwrapBbcGo',
      'unwrapBeforeItsNews',
      'unwrapBing',
      'unwrapBloglovin',
      'unwrapBridgyFed',
      'unwrapBsky',
      'unwrapBytedance',
      'unwrapCalendly',
      'unwrapCanva',
      'unwrapChimpfeedr',
      'unwrapChitika',
      'unwrapClosedAffiliate',
      'unwrapClosedDereferer',
      'unwrapCnetRedirect',
      'unwrapCsdn',
      'unwrapDatalifeEngine',
      'unwrapDerefMail',
      'unwrapDereferer',
      'unwrapDeviantartOutgoing',
      'unwrapDiggReader',
      'unwrapDisqus',
      'unwrapDouban',
      'unwrapDpgConsent',
      'unwrapDropbox',
      'unwrapDuckduckgo',
      'unwrapDzen',
      'unwrapEbuzzing',
      'unwrapEllo',
      'unwrapEvernote',
      'unwrapFacebook',
      'unwrapFeedburnerEmailFlare',
      'unwrapFeedburnerScript',
      'unwrapFeedsportal',
      'unwrapFeishu',
      'unwrapFirebaseDynamicLinks',
      'unwrapFlattrSubmit',
      'unwrapFlipboard',
      'unwrapForbesConsent',
      'unwrapForbesWelcome',
      'unwrapFtc',
      'unwrapFurl',
      'unwrapGateSc',
      'unwrapGfnLinkProxy',
      'unwrapGitee',
      'unwrapGoogle',
      'unwrapGoogleAffiliateNetwork',
      'unwrapGoogleAmpViewer',
      'unwrapGoogleBookmarks',
      'unwrapGoogleBuzz',
      'unwrapGoogleCache',
      'unwrapGoogleConsent',
      'unwrapGoogleMeet',
      'unwrapGoogleNews',
      'unwrapGoogleNewsModern',
      'unwrapGooglePlusShare',
      'unwrapGooglePodcasts',
      'unwrapGoogleReader',
      'unwrapGoogleReaderFrame',
      'unwrapGoogleReaderShare',
      'unwrapGoogleScholar',
      'unwrapGoogleTranscoder',
      'unwrapGoogleWebLight',
      'unwrapGophoto',
      'unwrapHackerone',
      'unwrapHashnode',
      'unwrapHearthis',
      'unwrapHirkereso',
      'unwrapHorde',
      'unwrapHrefLi',
      'unwrapInfospace',
      'unwrapInstagram',
      'unwrapInvidiousRedirect',
      'unwrapInvisionNoExternalLinks',
      'unwrapIrs',
      'unwrapJianshuGo',
      'unwrapJive',
      'unwrapJuejin',
      'unwrapKaskus',
      'unwrapKleinanzeigen',
      'unwrapKlix',
      'unwrapLd246',
      'unwrapLinkedin',
      'unwrapLivedoorBlogLink',
      'unwrapLivedoorReader',
      'unwrapLivejournal',
      'unwrapLogicboard',
      'unwrapMailRu',
      'unwrapMedium',
      'unwrapMicrosoftDownloads',
      'unwrapMicrosoftTranslator',
      'unwrapMintFeeder',
      'unwrapMixx',
      'unwrapMoapi',
      'unwrapMozillaOutgoing',
      'unwrapMyAolFeeds',
      'unwrapMyspaceShare',
      'unwrapNaverMatomeImage',
      'unwrapNaverOutgoing',
      'unwrapNetcentrum',
      'unwrapNewsvine',
      'unwrapNicoMs',
      'unwrapNodeseek',
      'unwrapNytimesAds',
      'unwrapOkRu',
      'unwrapOrkut',
      'unwrapOschina',
      'unwrapOsnova',
      'unwrapOverblog',
      'unwrapPageflakes',
      'unwrapPhilpapers',
      'unwrapPikabu',
      'unwrapPingFm',
      'unwrapPinterest',
      'unwrapPocket',
      'unwrapPocketSave',
      'unwrapQqPc',
      'unwrapQqSupport',
      'unwrapRamblerMail',
      'unwrapReadability',
      'unwrapRedditOut',
      'unwrapRediffmail',
      'unwrapResearchgate',
      'unwrapSapHelp',
      'unwrapSeesaaAffiliate',
      'unwrapSegmentfault',
      'unwrapShopstyle',
      'unwrapSinaRss',
      'unwrapSkyrock',
      'unwrapSlack',
      'unwrapSoSearch',
      'unwrapSoundcloud',
      'unwrapSpiegelConsent',
      'unwrapSspai',
      'unwrapSteamLinkfilter',
      'unwrapStitcher',
      'unwrapStorify',
      'unwrapStumbleupon',
      'unwrapTapatalk',
      'unwrapTaringa',
      'unwrapTaringaImage',
      'unwrapTeacup',
      'unwrapThreads',
      'unwrapTiktok',
      'unwrapTumblr',
      'unwrapTumblrConsent',
      'unwrapTwitterRedirect',
      'unwrapUcoz',
      'unwrapVanilla',
      'unwrapVbulletin',
      'unwrapVirgool',
      'unwrapVisibli',
      'unwrapVkAway',
      'unwrapWashingtonPostConsent',
      'unwrapWeibo',
      'unwrapWikidot',
      'unwrapWindowsLiveShare',
      'unwrapWpPoczta',
      'unwrapWumii',
      'unwrapXenforoLinkProxy',
      'unwrapXengentr',
      'unwrapYahooBookmarks',
      'unwrapYahooClickRedirect',
      'unwrapYahooJapan',
      'unwrapYahooJapanAmpViewer',
      'unwrapYahooSearch',
      'unwrapYandexCache',
      'unwrapYandexDocviewer',
      'unwrapYandexMail',
      'unwrapYelp',
      'unwrapYoutube',
      'unwrapYoutubeEmbed',
      'unwrapZemanta',
      'unwrapZhihu',
    ]

    expect(getNames(urlpurifier.defaultUnwrappers)).toEqual(expected)
  })
})

describe('unwrapper categories', () => {
  it('should place every exported unwrapper in a category', () => {
    const placed: Array<unknown> = categories.flat()
    const unplaced = exportedUnwrappers.filter(([, unwrapper]) => !placed.includes(unwrapper))

    expect(unplaced.map(([name]) => name)).toHaveLength(0)
  })

  it('should place no unwrapper in two categories', () => {
    const placed = categories.flat()

    expect(new Set(placed).size).toBe(placed.length)
  })
})

// A link whose fragment the wrapper's own page reads, or an image, where a fragment means nothing.
const fragmentOwners: Array<unknown> = [
  ...urlpurifier.documentViewerUnwrappers, // The viewer's own page position
  ...urlpurifier.imageProxyUnwrappers,
  urlpurifier.unwrapAmpCache, // The /v/ viewer's init params
  urlpurifier.unwrapBaiduImage,
  urlpurifier.unwrapChimpfeedr, // An image
  urlpurifier.unwrapForbesWelcome, // A stamp of the visit, #586e38b4567f
  urlpurifier.unwrapGoogleAmpViewer,
  urlpurifier.unwrapGoogle, // The /imgres page's own #imgrc=
  urlpurifier.unwrapGophoto,
  urlpurifier.unwrapNaverMatomeImage,
  urlpurifier.unwrapTaringaImage,
  urlpurifier.unwrapWikiwix, // #federation=
  urlpurifier.unwrapYahooJapanAmpViewer,
]

describe('redirect and proxy unwrappers', () => {
  const intents = intentCategories.flat()
  const redirects = categories.flat().filter((unwrapper) => !intents.includes(unwrapper))
  const redirectUnwrappers: Array<[string, UrlUnwrapper]> = []

  for (const [name, unwrapper] of exportedUnwrappers) {
    const entry = redirects.find((candidate) => candidate === unwrapper)

    if (entry) {
      redirectUnwrappers.push([name, entry])
    }
  }

  it('should still unwrap a fixture url with a fragment appended', () => {
    const stopped: Array<string> = []

    for (const href of readFixtureUrls()) {
      for (const [name, unwrap] of redirectUnwrappers) {
        if (unwrap(new URL(href)) && !unwrap(new URL(`${href}#x`))) {
          stopped.push(`${name} ${href}`)
        }
      }
    }

    const expected: Array<string> = []

    expect(stopped).toEqual(expected)
  })

  it('should keep the fragment appended to a fixture url', () => {
    const dropped: Array<string> = []

    for (const href of readFixtureUrls()) {
      if (href.includes('#')) {
        continue
      }

      for (const [name, unwrap] of redirectUnwrappers) {
        if (fragmentOwners.includes(unwrap)) {
          continue
        }

        const plain = unwrap(new URL(href))
        const target = unwrap(new URL(`${href}#x`))

        if (!plain || !target) {
          continue
        }

        // A fragment the target carries itself wins over the link's.
        if (target !== (plain.includes('#') ? plain : `${plain}#x`)) {
          dropped.push(`${name} ${href}`)
        }
      }
    }

    const expected: Array<string> = []

    expect(dropped).toEqual(expected)
  })
})

describe('intent unwrappers', () => {
  const intentUnwrappers: Array<[string, UrlUnwrapper]> = []

  for (const [name, unwrapper] of exportedUnwrappers) {
    const entry = intentCategories.flat().find((candidate) => candidate === unwrapper)

    if (entry) {
      intentUnwrappers.push([name, entry])
    }
  }

  it('should drop the fragment appended to a fixture url, except after a target in the path', () => {
    const hrefs = readFixtureUrls()
    const kept: Array<string> = []

    for (const [name, unwrap] of intentUnwrappers) {
      const isKept = hrefs.some((href) => {
        const plain = unwrap(new URL(href))

        if (!plain) {
          return false
        }

        return unwrap(new URL(`${href}#x`)) !== plain
      })

      if (isKept) {
        kept.push(name)
      }
    }

    // A target written into the link's path ends where the link's fragment starts.
    const expected = [
      'unwrapBloglines',
      'unwrapFeedly',
      'unwrapGoogleReader',
      'unwrapHatenaBookmark',
      'unwrapInoreader',
      'unwrapLivedoorReader',
      'unwrapMorss',
      'unwrapPodcastAddict',
      'unwrapSubscribeByEmail',
      'unwrapSubscribeOnAndroid',
    ]

    expect(kept).toEqual(expected)
  })
})

describe('url hooks', () => {
  const markingRepairUrlFn: RepairUrlFn = (url, baseUrl) => {
    return repairUrl(url, baseUrl).replace(fragmentRegex, '#repaired')
  }
  const markingResolveUrlFn: ResolveUrlFn = (url, baseUrl) => {
    return resolveUrl(url, baseUrl)?.replace(fragmentRegex, (fragment) => `${fragment}-resolved`)
  }

  it('should repair and resolve every target unwrapped from a fixture url', () => {
    const skipped: Array<string> = []
    let unwrapped = 0

    for (const unwrappers of categories) {
      for (const value of readFixtureUrls()) {
        // One layer per call, since the next target would hide a skip on this one.
        const target = urlpurifier.unwrapUrl(value, {
          unwrappers,
          repairUrlFn: markingRepairUrlFn,
          resolveUrlFn: markingResolveUrlFn,
        })

        if (!target) {
          continue
        }

        unwrapped += 1

        if (!target.endsWith('#repaired-resolved')) {
          skipped.push(value)
        }
      }
    }

    const expected: Array<string> = []

    expect(unwrapped).toBeGreaterThan(0)
    expect(skipped).toEqual(expected)
  })

  it('should run no hook on the input url, which its caller already repaired', () => {
    const value = 'https://example.com/post'

    const purified = urlpurifier.purifyUrl(value, {
      repairUrlFn: markingRepairUrlFn,
      resolveUrlFn: markingResolveUrlFn,
    })

    expect(purified).toBe(value)
  })
})

describe('knownTrackingParamLiterals', () => {
  it('should include names from the opt-in categories', () => {
    expect(urlpurifier.knownTrackingParamLiterals).toContain('utm_source')
  })
  it('should leave out a name only an entry holds', () => {
    expect(urlpurifier.knownTrackingParamLiterals).not.toContain('sid')
  })

  it('should leave out the self-referral ref', () => {
    expect(urlpurifier.knownTrackingParamLiterals).not.toContain('ref')
  })
})

describe('knownTrackingParamPatterns', () => {
  it('should hold only regexes', () => {
    const isEveryRegex = urlpurifier.knownTrackingParamPatterns.every((pattern) => {
      return pattern instanceof RegExp
    })

    expect(isEveryRegex).toBe(true)
  })
})
