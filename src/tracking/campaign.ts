import type { TrackingParam } from '../types.js'

// Digits alone name a record: `ncid=3` picks a feed and `pk_vid=0000014434` a video.
const valueWithLetterRegex = /[a-z]/i

// Campaign tags a site puts on its own links. The value is the same for every reader and tells the
// site where the visit came from, so stripping it removes the creator's traffic stats.
export const campaignParams: Array<TrackingParam> = [
  // Google Analytics / UTM.
  'utm_source', // Traffic source (e.g., google, newsletter).
  'utm_medium', // Marketing medium (e.g., cpc, email).
  'utm_campaign', // Campaign name.
  'utm_term', // Paid search keywords.
  'utm_content', // A/B test or ad variant identifier.
  'utm_reader', // Google News tracking.
  'utm_name', // Campaign name variant.
  'utm_viz_id', // Looker Studio visualization ID.

  // Email marketing.
  'mc_cid', // Mailchimp campaign ID.

  // Matomo / Piwik.
  'mtm_campaign', // Campaign name (modern Matomo prefix).
  'mtm_cid', // Campaign ID.
  'mtm_content', // Content variant.
  'mtm_group', // Campaign group.
  'mtm_keyword', // Search keyword.
  'mtm_medium', // Marketing medium.
  'mtm_placement', // Ad placement.
  'mtm_source', // Traffic source.
  // No `pk_` pattern: sites name a primary key that way, as `pk_no=1277435` for an article.
  'pk_campaign', // Legacy Piwik campaign name.
  'pk_cid', // Legacy Piwik campaign ID.
  'pk_content', // Legacy Piwik content variant.
  'pk_cpn', // Legacy Piwik campaign name.
  'pk_group', // Legacy Piwik campaign group.
  'pk_keyword', // Legacy Piwik keyword.
  'pk_kwd', // Legacy Piwik keyword.
  'pk_medium', // Legacy Piwik medium.
  'pk_placement', // Legacy Piwik ad placement.
  'pk_source', // Legacy Piwik source.
  { name: 'pk_vid', value: valueWithLetterRegex }, // Legacy Piwik visitor ID.

  // General tracking / referral.
  { name: 'ncid', value: valueWithLetterRegex }, // NBC/CNET network content tracking.
  'sr_share', // Social share referral tracking.
  'cmpid', // Generic publisher campaign ID.
  // 'ref', // Too generic, often functional.
  // 'ref_src', // Too generic, often functional.
  // 'ref_url', // Too generic, often functional.
  // 'source', // Too generic, often functional.
  // 'via', // Too generic, often functional.

  // Adobe.
  // 'cid', // Too generic, often functional: Google Maps place IDs.
  'sc_cid', // Site Catalyst campaign ID.
  's_cid', // Adobe Analytics campaign ID.

  // Webtrekk / Mapp.
  'wt_mc', // Webtrekk media code campaign tracking.
  'wt_zmc', // Webtrekk zoned media code.

  // Yahoo / Yandex.
  '_openstat', // OpenStat campaign tracking (Russian analytics).

  // Internal tracking systems.
  // No `itm_` or `int_` pattern: sites name an item or an integer that way, as `itm_seq_1=2` for
  // a feed's category and `int_artID=2080579` for an article.
  'itm_source', // Internal campaign source.
  'itm_medium', // Internal campaign medium.
  'itm_campaign', // Internal campaign name.
  'itm_content', // Internal campaign content variant.
  'itm_channel', // Internal marketing channel.
  'itm_audience', // Internal target audience.
  'itm_term', // Internal campaign term.
  'itm_element', // IKEA page element.
  'int_source', // Alternative internal source tracking.
  'int_medium', // Alternative internal medium tracking.
  'int_campaign', // Alternative internal campaign tracking.
  'int_content', // Alternative internal content tracking.
  'int_placement', // Internal ad placement.
  'int_campaign_type', // Internal campaign type.
  'int_keycode', // Internal key code for attribution.
  'int_term', // Alternative internal term tracking.
  'int_promo', // Internal promotion name.
  'int_cmp', // Internal campaign (Disney, Ticketmaster).
  'int_cmpgn', // Internal campaign (Ramsey Solutions).
  'int_dscpn', // Internal description (Ramsey Solutions).
  'int_fmt', // Internal format (Ramsey Solutions).
  'int_lctn', // Internal location (Ramsey Solutions).

  // G2i tracking (developer talent network).
  'g2i_source',
  'g2i_medium',
  'g2i_campaign',
  'g2i_or_o',
  'g2i_or_p',

  // AT Internet (Piano Analytics). No `at_` pattern: `at_code=295920` picks an article and
  // `at_uri` holds an AT Protocol address.
  'at_campaign', // Campaign name.
  'at_campaign_group', // Campaign group.
  'at_campaign_type', // Campaign type.
  'at_medium', // Marketing medium.
  'at_source', // Traffic source.
  'at_content', // Content variant.
  'at_term', // Search term.
  'at_creation', // Ad creative.
  'at_variant', // Ad variant.
  'at_variante', // Ad variant, in French.
  'at_format', // Ad format.
  'at_objective', // Campaign objective.
  'at_channel', // Marketing channel.
  'at_chaine', // Radio France station.
  'at_network', // Ad network.
  'at_platform', // Ad platform.
  'at_plateforme', // Ad platform, in French.
  'at_account', // Social media account.
  'at_compte', // Social media account, in French.
  'at_audience_id', // Target audience.
  'at_general_placement', // Ad placement.
  'at_detail_placement', // Ad placement detail.
  'at_email_type', // Email type.
  'at_emailtype', // Email type.
  'at_email_send_date', // Email send date.
  'at_send_date', // Email send date.
  'at_send_id', // Email send ID.
  'at_recipient_list', // Email recipient list.
  'at_link', // Email link.
  'at_link_id', // Shared link ID.
  'at_link_origin', // Account that shared the link.
  'at_link_title', // Shared link title.
  'at_link_type', // Shared link type.
  'at_ptr_name', // Social network the link was shared on.
  'at_ptr_type', // Kind of partner the link was shared on.
  'at_bbc_team', // BBC team.
  'at_brand', // BBC and BFM TV brand.
  'at_nation', // BBC nation.
  'at_product', // BBC product.
  'at_specific', // ZDF brand.
  'at_locale', // Radio France local station.
  /^at_custom\d+$/, // Custom tracking fields.
  /^at_custom_var\d+$/, // Custom tracking fields.

  // AddThis.
  'at_xt', // Share token.
  'at_si', // Session of a recommended link.
  'at_ab', // Test variant of a recommended link.
  'at_pos', // Position of a recommended link.
  'at_tot', // Number of recommended links.
  'at_pco', // Tool that showed a recommended link.

  // Misc tracking.
  // 'campaign_id', // Often functional: it picks the ad of a go2cloud.org frame.
  'hmb_campaign', // Unknown campaign tracking.
  'hmb_medium', // Unknown medium tracking.
  'hmb_source', // Unknown source tracking.
  'referer', // Misspelled referrer tracking.
  'referrer', // Referrer tracking.
  'xtor', // AT Internet campaign tracking.

  // Google Analytics / UTM. The de facto reserved analytics namespace,
  // including GA4 additions (utm_id, utm_source_platform) and vendor inventions.
  /^utm_[a-z0-9_-]+$/,

  // Common utm_ typo family seen in hand-typed campaign URLs.
  /^stm_[a-z0-9_-]+$/,

  // Matomo / Piwik.
  /^mtm_[a-z0-9_]+$/,
  /^piwik_[a-z0-9_]+$/,

  // G2i tracking.
  /^g2i_[a-z0-9_]+$/,

  // Coremetrics (cm_mmc, cm_mmca1..15).
  /^cm_mmca?\d*$/,
]
