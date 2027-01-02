import {
  facebookHostRegex,
  linkedinHostRegex,
  redditHosts,
  threadsHosts,
  xHosts,
  youtubeHostRegex,
} from '../constants.js'
import type { TrackingParam } from '../types.js'
import {
  aliexpressHostRegex,
  bilibiliHostRegex,
  taobaoHostRegex,
  tiktokHosts,
} from './clickAttribution.js'

// An Eloqua email opened in the browser, `app.<sender>/e/es`, answers 404 without `elq`. Senders
// name the host themselves, and these are the first labels they use.
const exceptEloquaHostRegex =
  /^(?!(?:app|application|apps|clk|images|link)\.|(?:.+\.)?(?:en25|eloqua)\.com$)/

// An address hashed to hex. A form can carry a plain address under the same name.
const hexHashRegex = /^[0-9a-f]{32,}$/i

// The share ID of Instagram, base64 of 10 to 13 letters and digits.
const instagramShareIdRegex = /^[a-z\d]{14,18}={0,2}$/i

// Ids of one person: a visitor, a session, a browser or an email recipient.
export const visitorIdParams: Array<TrackingParam> = [
  // Google Analytics / UTM.
  'utm_cid', // Client ID for cross-device tracking.

  // Meta / Facebook.
  'fb_action_ids', // Legacy Open Graph action tracking (user-identifying).
  'mibextid', // Share ID appended to links shared from Facebook.

  // Google Analytics cookies.
  '_ga', // GA client ID passed via URL.
  '_gl', // Cross-domain linker for session continuity.
  '_bk', // Undocumented, likely tracking-related.
  '_ke', // Undocumented, likely tracking-related.
  '_kx', // Klaviyo email tracking identifier.

  // Email marketing.
  '__s', // Drip email recipient tracking.
  'mc_eid', // Mailchimp subscriber/member ID.
  'mc_tc', // Mailchimp time of click tracking.
  'mkt_tok', // Marketo email tracking token.
  '_bta_tid', // Bronto email tracking ID.
  '_cldee', // ClickDimensions recipient token.
  'at_recipient_id', // AT Internet recipient ID.
  'bbeml', // Blackbaud recipient token.
  'dm_i', // Dotdigital recipient tag.
  { name: 'elq', hosts: exceptEloquaHostRegex }, // Oracle Eloqua recipient ID.
  'et_rid', // Salesforce Marketing Cloud recipient ID.
  'ml_sub', // MailerLite subscriber ID, short form.
  'ml_sub_hash', // MailerLite subscriber hash, short form.
  'os_ehash', // Recipient email hash.
  'sc_customer', // Selligent customer ID.
  'sc_eh', // Selligent email hash.
  'sc_uid', // Selligent recipient ID.
  'spUserID', // Silverpop recipient ID.
  'trk_contact', // Listrak contact ID.
  { name: 'user_email_address', value: hexHashRegex, hosts: ['ted.com'] }, // TED newsletter.

  // Instagram.
  'igshid', // Instagram share ID for tracking shared content.
  'igsh', // Instagram share ID (successor to igshid).

  // Sites that add an id to the links people share.
  { name: /^(?:extid|rdid)$/, hosts: facebookHostRegex }, // Facebook
  { name: 'ig_rid', hosts: ['instagram.com'] }, // Instagram
  // Instagram gives its share ID a new name from time to time, as `avpt` or `lqvp`.
  { name: /^[a-z]{4}$/, value: instagramShareIdRegex, hosts: ['instagram.com'] },
  { name: 'trkEmail', hosts: linkedinHostRegex }, // LinkedIn, the recipient of an email
  { name: /^(?:correlation_id|share_id)$/, hosts: redditHosts }, // Reddit
  { name: /^(?:dlsi|si|sp_cid)$/, hosts: /(?:^|\.)spotify\.com$/ }, // Spotify
  { name: 'xmt', hosts: threadsHosts }, // Threads
  { name: 'si', hosts: youtubeHostRegex }, // YouTube
  // X writes 22 base64url characters. Some links carry `s` inside the value, as `t=<id>%26s=19`.
  { name: 't', value: /^[\w-]{22}(?:&s=\d*)?$/, hosts: xHosts },

  // HubSpot.
  'hsCtaTracking', // CTA click tracking.
  '_hsenc', // Encrypted tracking identifier.
  '_hsmi', // Email message ID.
  '__hstc', // Cross-domain visitor tracking cookie.
  '__hsfp', // Browser fingerprint for cross-domain tracking.
  '__hssc', // Session tracking (view count, session start).

  // Adobe Experience Cloud.
  'adobe_mc', // Visitor ID passed between domains.
  'adobe_mc_ref', // Referrer passed between domains.
  'adobe_mc_sdid', // ID of one page view.

  // Microsoft.
  { name: 'cvid', hosts: ['msn.com'] }, // MSN session ID.

  // Webtrekk / Mapp.
  'wtrid', // Webtrekk/Mapp referrer tracking ID.

  // Shops and video sites that add an id to the links people share.
  { name: /^(?:btsid|curpageloguid)$/, hosts: aliexpressHostRegex }, // AliExpress
  { name: /^(?:buvid|seid|share_session_id|unique_k|vd_source)$/, hosts: bilibiliHostRegex },
  { name: 'ut_sk', hosts: taobaoHostRegex }, // Taobao and Tmall
  { name: /^(?:_d|share_link_id|u_code|web_id)$/, hosts: tiktokHosts }, // TikTok
  { name: 'sec_uid', hosts: ['tiktok.com'] }, // TikTok, the user on `m.tiktok.com/h5/share/usr/`

  // Newsletter platforms.
  '_bhlid', // Beehiiv link tracking ID.

  // Deep linking.
  '_branch_match_id', // Branch.io match ID.
  '_branch_referrer', // Branch.io referrer tracking.

  // Misc tracking.
  'ck_subscriber_id', // ConvertKit / Kit per-recipient email tracking ID.
  'ml_subscriber', // MailerLite subscriber ID.
  'ml_subscriber_hash', // MailerLite subscriber hash.
  'oly_anon_id', // Olytics/Omeda anonymous user ID.
  'oly_enc_id', // Olytics/Omeda encrypted customer ID.
  'vero_conv', // Vero email conversion tracking.
  'vero_id', // Vero email user ID.
  'vgo_ee', // Vero email engagement tracking.

  // Blueshift email.
  /^bsft_[a-z0-9_]+$/,

  // Salesforce Marketing Cloud.
  /^sfmc_[a-z0-9_]+$/,

  // Wunderkind email.
  /^oft_[a-z0-9_]+$/,
]
