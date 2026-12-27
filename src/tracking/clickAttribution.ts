import {
  facebookHostRegex,
  linkedinHostRegex,
  redditHosts,
  threadsHosts,
  xHosts,
  youtubeHostRegex,
} from '../constants.js'
import type { TrackingParam } from '../types.js'

const netflixHostRegex = /(?:^|\.)netflix\.com$/

// X writes one or two digits. Some links carry `t` inside the value, as `s=20%26t=<id>`.
const xShareSourceRegex = /^\d{1,2}(?:&t=[\w-]*)?$/

// `/^/` matches every name. A negative lookahead matches every name but the ones it lists.
const everyNameRegex = /^/
const exceptDouyinVideoRegex = /^(?!(?:modal_id|vid)$)/
const exceptJdProductRegex = /^(?!(?:id|shopid|skuids|suitid|wareid)$)/
const exceptIdRegex = /^(?!id$)/
const exceptXsecTokenRegex = /^(?!xsec_token$)/

const douyinHostRegex = /(?:^|\.)(?:douyin|iesdouyin)\.com$/
const kuaishouHostRegex = /(?:^|\.)(?:kuaishou\.com|m\.chenzhongtech\.com)$|^m\.gifshow\.com$/
const xiaohongshuHostRegex = /(?:^|\.)xiaohongshu\.com$/

// Ad, search and platform click attribution, added by the platform and not by the site.
export const clickAttributionParams: Array<TrackingParam> = [
  // Google Ads.
  'gclid', // Google Click ID for conversion tracking.
  'dclid', // DoubleClick/Display & Video 360 click ID.
  'gbraid', // iOS app-to-app measurement (privacy-compliant).
  'wbraid', // iOS web-to-app measurement (privacy-compliant).
  'gclsrc', // Click source indicator (ds=SA360, aw.ds=Google Ads via SA360).
  'gad_source', // Aggregate ad source (1=Search, 2=Display, 5=Shopping).
  'gad_campaignid', // Campaign ID for aggregate attribution.

  // Google Search Results.
  'srsltid', // Merchant Center auto-tagging for shopping results.

  // Meta / Facebook.
  'fbclid', // Facebook Click ID for ad attribution.
  'fb_action_types', // Legacy Open Graph action types (e.g., og.likes).
  'fb_source', // Click origin context within Facebook.
  'fb_ref', // Custom referral string for analytics.
  { name: /^(?:action_history|comment_tracking|paipv|sfnsn)$/, hosts: facebookHostRegex },
  { name: /^hc_(?:location|ref)$/, hosts: facebookHostRegex }, // Page part a link was clicked in.
  { name: /^__(?:cft|tn|xts)__(?:\[\d+\])?$/, hosts: facebookHostRegex }, // Click position.
  { name: 'slof', hosts: threadsHosts }, // Threads share flag.

  // Microsoft / LinkedIn.
  'li_fat_id', // LinkedIn ad click ID.
  'msclkid', // Microsoft Advertising click ID.
  { name: /^(?:lipi|original_referer)$/, hosts: linkedinHostRegex }, // Page a link was clicked on.
  { name: /^(?:ebp|refid|trackingid|trkinfo)$/, hosts: linkedinHostRegex }, // Ids of one click.

  // Twitter / X.
  'twclid', // X/Twitter click ID for conversion tracking.
  '__twitter_impression', // Impression tracking flag on shared links.
  { name: /^ref_(?:src|url)$/, hosts: xHosts }, // Embed label and the embedding page.
  { name: /^(?:cn|cxt)$/, hosts: xHosts }, // Notification email type and timeline click.
  { name: 's', value: xShareSourceRegex, hosts: xHosts }, // App a post was shared from.

  // TikTok.
  'ttclid', // TikTok click ID for ad attribution.

  // Reddit.
  { name: 'rdt', hosts: redditHosts }, // Redirect counter.

  // YouTube.
  { name: 'ab_channel', hosts: youtubeHostRegex }, // Channel name, beside the video id.
  { name: /^(?:feature|pp|source_ve_path)$/, hosts: youtubeHostRegex }, // Click position.
  { name: /^embeds_referring_(?:euri|origin)$/, hosts: youtubeHostRegex }, // Embedding page.

  // Netflix.
  { name: /^(?:tctx|trackid|trkid)$/, hosts: netflixHostRegex }, // Row and position of a title.

  // HubSpot.
  'hsa_acc', // HubSpot Ads account ID.
  'hsa_ad', // Ad ID.
  'hsa_cam', // Campaign ID.
  'hsa_grp', // Ad group ID.
  'hsa_kw', // Keyword.
  'hsa_mt', // Match type.
  'hsa_net', // Ad network (Google, Facebook, LinkedIn).
  'hsa_src', // Traffic source.
  'hsa_tgt', // Target audience.
  'hsa_ver', // Tracking version.

  // Adobe.
  's_kwcid', // Adobe Advertising AMO ID for attribution.
  'ef_id', // Adobe EF ID for granular event tracking.

  // Cxense / Chartbeat.
  'cx_click', // Cxense click tracking.
  'cx_recsOrder', // Cxense recommendation order.
  'cx_recsWidget', // Cxense recommendation widget ID.

  // Outbrain / Taboola.
  'obOrigUrl', // Outbrain original URL preservation.
  'dicbo', // Outbrain click ID for conversion tracking.

  // Yahoo / Yandex.
  'yclid', // Yahoo click ID for ad attribution.
  'ysclid', // Yandex click ID for ad attribution.
  'ymclid', // Yandex Market click ID.

  // Facebook Open Graph (legacy).
  'action_object_map', // Open Graph action object mapping.
  'action_ref_map', // Open Graph action reference mapping.
  'action_type_map', // Open Graph action type mapping.

  // eBay.
  'algo_expid', // Algorithm experiment ID.
  'algo_pvid', // Page view ID for tracking.

  // Misc tracking.
  'click_sum', // Click aggregation.
  'fref', // Facebook legacy referral (predecessor to fb_source).
  'gs_l', // Google Search internal logging.
  'rb_clickid', // Unknown click ID.
  'epik', // Pinterest ad click ID.
  // Kenshoo writes a UUID. An affiliate link puts its network's click id here.
  { name: 'k_clickid', value: /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i },
  'mt_click_id', // VK myTarget click ID.
  'rdt_cid', // Reddit Ads click ID.
  'syclid', // Shopify click ID.
  'sznclid', // Seznam click ID.
  'tgclid', // Ad click ID on Disney+ links.
  'spm', // Alibaba/AliExpress on-page click position.
  'trk', // LinkedIn tracking param.
  'wickedid', // Wicked Reports Facebook attribution.

  // HubSpot ads.
  /^hsa_[a-z0-9_]+$/,

  // Share links whose query only names the sharer and the app. Douyin's `modal_id` and `vid` select
  // the video a page opens.
  { name: exceptDouyinVideoRegex, hosts: douyinHostRegex }, // Douyin
  { name: everyNameRegex, hosts: kuaishouHostRegex }, // Kuaishou
  { name: everyNameRegex, hosts: ['post.smzdm.com', 'smzdm.com'] }, // SMZDM
  { name: exceptJdProductRegex, hosts: ['item.jd.com', 'item.m.jd.com'] }, // JD product pages
  { name: exceptIdRegex, hosts: ['y.music.163.com'] }, // NetEase Cloud Music
  { name: exceptXsecTokenRegex, hosts: xiaohongshuHostRegex }, // Xiaohongshu
]
