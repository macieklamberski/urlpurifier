import { isString } from 'trousse'
import { affiliateParams } from './tracking/affiliate.js'
import { campaignParams } from './tracking/campaign.js'
import { clickAttributionParams } from './tracking/clickAttribution.js'
import { housekeepingParams } from './tracking/housekeeping.js'
import { clickAttributionPaths } from './tracking/paths.js'
import { sessionIdParams } from './tracking/session.js'
import { visitorIdParams } from './tracking/visitorId.js'
import type { TrackingParam, TrackingPath, UrlUnwrapper } from './types.js'
import { unwrap2performant } from './unwrappers/2performant.js'
import { unwrap4pda } from './unwrappers/4pda.js'
import { unwrap5chJump } from './unwrappers/5chJump.js'
import { unwrap12ft } from './unwrappers/12ft.js'
import { unwrapA8Net } from './unwrappers/a8Net.js'
import { unwrapAboutCom } from './unwrappers/aboutCom.js'
import { unwrapAcast } from './unwrappers/acast.js'
import { unwrapAccesstrade } from './unwrappers/accesstrade.js'
import { unwrapAceml } from './unwrappers/aceml.js'
import { unwrapAdcell } from './unwrappers/adcell.js'
import { unwrapAddThis } from './unwrappers/addThis.js'
import { unwrapAddToAny } from './unwrappers/addToAny.js'
import { unwrapAddToAnySubscribe } from './unwrappers/addToAnySubscribe.js'
import { unwrapAddToMyYahoo } from './unwrappers/addToMyYahoo.js'
import { unwrapAdfly } from './unwrappers/adfly.js'
import { unwrapAdfocus } from './unwrappers/adfocus.js'
import { unwrapAdjust } from './unwrappers/adjust.js'
import { unwrapAdmitad } from './unwrappers/admitad.js'
import { unwrapAdrecord } from './unwrappers/adrecord.js'
import { unwrapAdtraction } from './unwrappers/adtraction.js'
import { unwrapAffilae } from './unwrappers/affilae.js'
import { unwrapAffiliateFuture } from './unwrappers/affiliateFuture.js'
import { unwrapAffiliatesOne } from './unwrappers/affiliatesOne.js'
import { unwrapAffilinet } from './unwrappers/affilinet.js'
import { unwrapAffitch } from './unwrappers/affitch.js'
import { unwrapAliexpress } from './unwrappers/aliexpress.js'
import { unwrapAliyun } from './unwrappers/aliyun.js'
import { unwrapAllblog } from './unwrappers/allblog.js'
import { unwrapAmazonAffiliate } from './unwrappers/amazonAffiliate.js'
import { unwrapAmazonSes } from './unwrappers/amazonSes.js'
import { unwrapAmpCache } from './unwrappers/ampCache.js'
import { unwrapAmpCacheImage } from './unwrappers/ampCacheImage.js'
import { unwrapAnchor } from './unwrappers/anchor.js'
import { unwrapAnonymouse } from './unwrappers/anonymouse.js'
import { unwrapAnonymTo } from './unwrappers/anonymTo.js'
import { unwrapAntennaPod } from './unwrappers/antennaPod.js'
import { unwrapAnytimePlayer } from './unwrappers/anytimePlayer.js'
import { unwrapAolImage } from './unwrappers/aolImage.js'
import { unwrapAppsflyerOnelink } from './unwrappers/appsflyerOnelink.js'
import { unwrapApptrkr } from './unwrappers/apptrkr.js'
import { unwrapArchiveToday } from './unwrappers/archiveToday.js'
import { unwrapArcXp } from './unwrappers/arcXp.js'
import { unwrapArquivo } from './unwrappers/arquivo.js'
import { unwrapArtsyImage } from './unwrappers/artsyImage.js'
import { unwrapArttrack } from './unwrappers/arttrack.js'
import { unwrapArxiv } from './unwrappers/arxiv.js'
import { unwrapAsk } from './unwrappers/ask.js'
import { unwrapAstroImage } from './unwrappers/astroImage.js'
import { unwrapAugure } from './unwrappers/augure.js'
import { unwrapAusha } from './unwrappers/ausha.js'
import { unwrapAvantlink } from './unwrappers/avantlink.js'
import { unwrapAwesound } from './unwrappers/awesound.js'
import { unwrapAwin } from './unwrappers/awin.js'
import { unwrapAxigen } from './unwrappers/axigen.js'
import { unwrapBabyblog } from './unwrappers/babyblog.js'
import { unwrapBacLacWebArchive } from './unwrappers/bacLacWebArchive.js'
import { unwrapBaiduImage } from './unwrappers/baiduImage.js'
import { unwrapBale } from './unwrappers/bale.js'
import { unwrapBananatag } from './unwrappers/bananatag.js'
import { unwrapBarracudaLinkProtect } from './unwrappers/barracudaLinkProtect.js'
import { unwrapBbcGo } from './unwrappers/bbcGo.js'
import { unwrapBeforeItsNews } from './unwrappers/beforeItsNews.js'
import { unwrapBig5Gate } from './unwrappers/big5Gate.js'
import { unwrapBing } from './unwrappers/bing.js'
import { unwrapBingAds } from './unwrappers/bingAds.js'
import { unwrapBingImage } from './unwrappers/bingImage.js'
import { unwrapBitrix } from './unwrappers/bitrix.js'
import { unwrapBitrixBanner } from './unwrappers/bitrixBanner.js'
import { unwrapBizrate } from './unwrappers/bizrate.js'
import { unwrapBlinkList } from './unwrappers/blinkList.js'
import { unwrapBloggerBlogThis } from './unwrappers/bloggerBlogThis.js'
import { unwrapBloggerImageProxy } from './unwrappers/bloggerImageProxy.js'
import { unwrapBloglines } from './unwrappers/bloglines.js'
import { unwrapBloglovin } from './unwrappers/bloglovin.js'
import { unwrapBlogmura } from './unwrappers/blogmura.js'
import { unwrapBlubrry } from './unwrappers/blubrry.js'
import { unwrapBolPartner } from './unwrappers/bolPartner.js'
import { unwrapBooksImage } from './unwrappers/booksImage.js'
import { unwrapBridgyFed } from './unwrappers/bridgyFed.js'
import { unwrapBrightspot } from './unwrappers/brightspot.js'
import { unwrapBsky } from './unwrappers/bsky.js'
import { unwrapBuffer } from './unwrappers/buffer.js'
import { unwrapBusinessWire } from './unwrappers/businessWire.js'
import { unwrapButton } from './unwrappers/button.js'
import { unwrapBuyAt } from './unwrappers/buyAt.js'
import { unwrapBuybox } from './unwrappers/buybox.js'
import { unwrapBuzzstream } from './unwrappers/buzzstream.js'
import { unwrapBytedance } from './unwrappers/bytedance.js'
import { unwrapCake } from './unwrappers/cake.js'
import { unwrapCaLegislature } from './unwrappers/caLegislature.js'
import { unwrapCalendly } from './unwrappers/calendly.js'
import { unwrapCamo } from './unwrappers/camo.js'
import { unwrapCanva } from './unwrappers/canva.js'
import { unwrapCastPlus } from './unwrappers/castPlus.js'
import { unwrapCcbill } from './unwrappers/ccbill.js'
import { unwrapChartable } from './unwrappers/chartable.js'
import { unwrapCheckPointHarmony } from './unwrappers/checkPointHarmony.js'
import { unwrapChimpfeedr } from './unwrappers/chimpfeedr.js'
import { unwrapChitika } from './unwrappers/chitika.js'
import { unwrapCiscoSecureWeb } from './unwrappers/ciscoSecureWeb.js'
import { unwrapCjNetwork } from './unwrappers/cjNetwork.js'
import { unwrapClaritas } from './unwrappers/claritas.js'
import { unwrapCleverbridge } from './unwrappers/cleverbridge.js'
import { unwrapClevercomm } from './unwrappers/clevercomm.js'
import { unwrapClosedAffiliate } from './unwrappers/closedAffiliate.js'
import { unwrapClosedDereferer } from './unwrappers/closedDereferer.js'
import { unwrapCloudflareImages } from './unwrappers/cloudflareImages.js'
import { unwrapCloudhq } from './unwrappers/cloudhq.js'
import { unwrapCloudimg } from './unwrappers/cloudimg.js'
import { unwrapCloudinaryFetch } from './unwrappers/cloudinaryFetch.js'
import { unwrapCloze } from './unwrappers/cloze.js'
import { unwrapCnetRedirect } from './unwrappers/cnetRedirect.js'
import { unwrapCohst } from './unwrappers/cohst.js'
import { unwrapCommissionFactory } from './unwrappers/commissionFactory.js'
import { unwrapCommunicationads } from './unwrappers/communicationads.js'
import { unwrapConstantContact } from './unwrappers/constantContact.js'
import { unwrapConstantContactImage } from './unwrappers/constantContactImage.js'
import { unwrapContactMonkey } from './unwrappers/contactMonkey.js'
import { unwrapConvertiser } from './unwrappers/convertiser.js'
import { unwrapCourseraImage } from './unwrappers/courseraImage.js'
import { unwrapCsdn } from './unwrappers/csdn.js'
import { unwrapCse360 } from './unwrappers/cse360.js'
import { unwrapCuelinks } from './unwrappers/cuelinks.js'
import { unwrapDasBlog } from './unwrappers/dasBlog.js'
import { unwrapDatalifeEngine } from './unwrappers/datalifeEngine.js'
import { unwrapDaumImage } from './unwrappers/daumImage.js'
import { unwrapDelicious } from './unwrappers/delicious.js'
import { unwrapDeployer } from './unwrappers/deployer.js'
import { unwrapDereferer } from './unwrappers/dereferer.js'
import { unwrapDerefMail } from './unwrappers/derefMail.js'
import { unwrapDeviantartOutgoing } from './unwrappers/deviantartOutgoing.js'
import { unwrapDevToImage } from './unwrappers/devToImage.js'
import { unwrapDiasporaShare } from './unwrappers/diasporaShare.js'
import { unwrapDiggReader } from './unwrappers/diggReader.js'
import { unwrapDiggSubmit } from './unwrappers/diggSubmit.js'
import { unwrapDigidip } from './unwrappers/digidip.js'
import { unwrapDigikala } from './unwrappers/digikala.js'
import { unwrapDiigoPost } from './unwrappers/diigoPost.js'
import { unwrapDirectMail } from './unwrappers/directMail.js'
import { unwrapDiscordImage } from './unwrappers/discordImage.js'
import { unwrapDisqus } from './unwrappers/disqus.js'
import { unwrapDisqusImage } from './unwrappers/disqusImage.js'
import { unwrapDmmAffiliate } from './unwrappers/dmmAffiliate.js'
import { unwrapDognet } from './unwrappers/dognet.js'
import { unwrapDouban } from './unwrappers/douban.js'
import { unwrapDpgConsent } from './unwrappers/dpgConsent.js'
import { unwrapDropbox } from './unwrappers/dropbox.js'
import { unwrapDrupalOembed } from './unwrappers/drupalOembed.js'
import { unwrapDstats } from './unwrappers/dstats.js'
import { unwrapDuckduckgo } from './unwrappers/duckduckgo.js'
import { unwrapDuckduckgoAds } from './unwrappers/duckduckgoAds.js'
import { unwrapDuckduckgoImage } from './unwrappers/duckduckgoImage.js'
import { unwrapDuomai } from './unwrappers/duomai.js'
import { unwrapDyn } from './unwrappers/dyn.js'
import { unwrapDzen } from './unwrappers/dzen.js'
import { unwrapEasyMarketing } from './unwrappers/easyMarketing.js'
import { unwrapEbayRover } from './unwrappers/ebayRover.js'
import { unwrapEbuzzing } from './unwrappers/ebuzzing.js'
import { unwrapEClick } from './unwrappers/eClick.js'
import { unwrapEdgepilot } from './unwrappers/edgepilot.js'
import { unwrapEffiliation } from './unwrappers/effiliation.js'
import { unwrapEhub } from './unwrappers/ehub.js'
import { unwrapElasticEmail } from './unwrappers/elasticEmail.js'
import { unwrapEllo } from './unwrappers/ello.js'
import { unwrapEmbedly } from './unwrappers/embedly.js'
import { unwrapEmbedlyImage } from './unwrappers/embedlyImage.js'
import { unwrapEpn } from './unwrappers/epn.js'
import { unwrapEsva } from './unwrappers/esva.js'
import { unwrapEulerian } from './unwrappers/eulerian.js'
import { unwrapEvernote } from './unwrappers/evernote.js'
import { unwrapEvernoteClip } from './unwrappers/evernoteClip.js'
import { unwrapExciteTranslate } from './unwrappers/exciteTranslate.js'
import { unwrapExpediaAffiliate } from './unwrappers/expediaAffiliate.js'
import { unwrapFacebook } from './unwrappers/facebook.js'
import { unwrapFacebookImage } from './unwrappers/facebookImage.js'
import { unwrapFacebookShare } from './unwrappers/facebookShare.js'
import { unwrapFanbridge } from './unwrappers/fanbridge.js'
import { unwrapFederatedMedia } from './unwrappers/federatedMedia.js'
import { unwrapFeed2js } from './unwrappers/feed2js.js'
import { unwrapFeedblitz } from './unwrappers/feedblitz.js'
import { unwrapFeedburnerEmailFlare } from './unwrappers/feedburnerEmailFlare.js'
import { unwrapFeedburnerScript } from './unwrappers/feedburnerScript.js'
import { unwrapFeedland } from './unwrappers/feedland.js'
import { unwrapFeedly } from './unwrappers/feedly.js'
import { unwrapFeedStatistics } from './unwrappers/feedStatistics.js'
import { unwrapFeedsportal } from './unwrappers/feedsportal.js'
import { unwrapFeedValidator } from './unwrappers/feedValidator.js'
import { unwrapFeishu } from './unwrappers/feishu.js'
import { unwrapFinalsite } from './unwrappers/finalsite.js'
import { unwrapFirebaseDynamicLinks } from './unwrappers/firebaseDynamicLinks.js'
import { unwrapFireeye } from './unwrappers/fireeye.js'
import { unwrapFirstory } from './unwrappers/firstory.js'
import { unwrapFiveByFive } from './unwrappers/fiveByFive.js'
import { unwrapFiverr } from './unwrappers/fiverr.js'
import { unwrapFlattrSubmit } from './unwrappers/flattrSubmit.js'
import { unwrapFlexoffers } from './unwrappers/flexoffers.js'
import { unwrapFlipboard } from './unwrappers/flipboard.js'
import { unwrapFlipboardShare } from './unwrappers/flipboardShare.js'
import { unwrapForbesConsent } from './unwrappers/forbesConsent.js'
import { unwrapForbesWelcome } from './unwrappers/forbesWelcome.js'
import { unwrapForocoches } from './unwrappers/forocoches.js'
import { unwrapFortimail } from './unwrappers/fortimail.js'
import { unwrapFreedium } from './unwrappers/freedium.js'
import { unwrapFriendFeed } from './unwrappers/friendFeed.js'
import { unwrapFtc } from './unwrappers/ftc.js'
import { unwrapFtImage } from './unwrappers/ftImage.js'
import { unwrapFurl } from './unwrappers/furl.js'
import { unwrapGabCompose } from './unwrappers/gabCompose.js'
import { unwrapGateSc } from './unwrappers/gateSc.js'
import { unwrapGenericCarrier } from './unwrappers/genericCarrier.js'
import { unwrapGenericPathCarrier } from './unwrappers/genericPathCarrier.js'
import { unwrapGeoriot } from './unwrappers/georiot.js'
import { unwrapGettrShare } from './unwrappers/gettrShare.js'
import { unwrapGfnLinkProxy } from './unwrappers/gfnLinkProxy.js'
import { unwrapGitee } from './unwrappers/gitee.js'
import { unwrapGlueUp } from './unwrappers/glueUp.js'
import { unwrapGmailImage } from './unwrappers/gmailImage.js'
import { unwrapGodcaster } from './unwrappers/godcaster.js'
import { unwrapGoogle } from './unwrappers/google.js'
import { unwrapGoogleAds } from './unwrappers/googleAds.js'
import { unwrapGoogleAffiliateNetwork } from './unwrappers/googleAffiliateNetwork.js'
import { unwrapGoogleAlertsShare } from './unwrappers/googleAlertsShare.js'
import { unwrapGoogleAmpViewer } from './unwrappers/googleAmpViewer.js'
import { unwrapGoogleBookmarks } from './unwrappers/googleBookmarks.js'
import { unwrapGoogleBuzz } from './unwrappers/googleBuzz.js'
import { unwrapGoogleCache } from './unwrappers/googleCache.js'
import { unwrapGoogleConsent } from './unwrappers/googleConsent.js'
import { unwrapGoogleDocsViewer } from './unwrappers/googleDocsViewer.js'
import { unwrapGoogleMeet } from './unwrappers/googleMeet.js'
import { unwrapGoogleNews } from './unwrappers/googleNews.js'
import { unwrapGoogleNewsModern } from './unwrappers/googleNewsModern.js'
import { unwrapGooglePlusShare } from './unwrappers/googlePlusShare.js'
import { unwrapGooglePodcasts } from './unwrappers/googlePodcasts.js'
import { unwrapGoogleReader } from './unwrappers/googleReader.js'
import { unwrapGoogleReaderFrame } from './unwrappers/googleReaderFrame.js'
import { unwrapGoogleReaderShare } from './unwrappers/googleReaderShare.js'
import { unwrapGoogleScholar } from './unwrappers/googleScholar.js'
import { unwrapGoogleTranscoder } from './unwrappers/googleTranscoder.js'
import { unwrapGoogleTranslate } from './unwrappers/googleTranslate.js'
import { unwrapGoogleTranslateFrame } from './unwrappers/googleTranslateFrame.js'
import { unwrapGoogleWebLight } from './unwrappers/googleWebLight.js'
import { unwrapGophoto } from './unwrappers/gophoto.js'
import { unwrapGovdelivery } from './unwrappers/govdelivery.js'
import { unwrapGroupMail } from './unwrappers/groupMail.js'
import { unwrapGroupon } from './unwrappers/groupon.js'
import { unwrapGumball } from './unwrappers/gumball.js'
import { unwrapGurunavi } from './unwrappers/gurunavi.js'
import { unwrapHackerNewsSubmit } from './unwrappers/hackerNewsSubmit.js'
import { unwrapHackerone } from './unwrappers/hackerone.js'
import { unwrapHanweb } from './unwrappers/hanweb.js'
import { unwrapHashnode } from './unwrappers/hashnode.js'
import { unwrapHasoffers } from './unwrappers/hasoffers.js'
import { unwrapHatenaBookmark } from './unwrappers/hatenaBookmark.js'
import { unwrapHatenaImage } from './unwrappers/hatenaImage.js'
import { unwrapHearthis } from './unwrappers/hearthis.js'
import { unwrapHellohq } from './unwrappers/hellohq.js'
import { unwrapHirkereso } from './unwrappers/hirkereso.js'
import { unwrapHorde } from './unwrappers/horde.js'
import { unwrapHornetsecurity } from './unwrappers/hornetsecurity.js'
import { unwrapHrefLi } from './unwrappers/hrefLi.js'
import { unwrapHtmlPreview } from './unwrappers/htmlPreview.js'
import { unwrapHubspotSidekick } from './unwrappers/hubspotSidekick.js'
import { unwrapHypothesisVia } from './unwrappers/hypothesisVia.js'
import { unwrapIcptrack } from './unwrappers/icptrack.js'
import { unwrapIframely } from './unwrappers/iframely.js'
import { unwrapIgafnl } from './unwrappers/igafnl.js'
import { unwrapImagekit } from './unwrappers/imagekit.js'
import { unwrapImgix } from './unwrappers/imgix.js'
import { unwrapImgproxy } from './unwrappers/imgproxy.js'
import { unwrapImpact } from './unwrappers/impact.js'
import { unwrapIndexHu } from './unwrappers/indexHu.js'
import { unwrapInfospace } from './unwrappers/infospace.js'
import { unwrapInoreader } from './unwrappers/inoreader.js'
import { unwrapInsiderAffiliate } from './unwrappers/insiderAffiliate.js'
import { unwrapInstagram } from './unwrappers/instagram.js'
import { unwrapInstapaperSave } from './unwrappers/instapaperSave.js'
import { unwrapIntranetQuorum } from './unwrappers/intranetQuorum.js'
import { unwrapInvidiousRedirect } from './unwrappers/invidiousRedirect.js'
import { unwrapInvisionEmbed } from './unwrappers/invisionEmbed.js'
import { unwrapInvisionImageProxy } from './unwrappers/invisionImageProxy.js'
import { unwrapInvisionNoExternalLinks } from './unwrappers/invisionNoExternalLinks.js'
import { unwrapInvolveAsia } from './unwrappers/involveAsia.js'
import { unwrapIrs } from './unwrappers/irs.js'
import { unwrapJetpack } from './unwrappers/jetpack.js'
import { unwrapJianshuGo } from './unwrappers/jianshuGo.js'
import { unwrapJive } from './unwrappers/jive.js'
import { unwrapJuejin } from './unwrappers/juejin.js'
import { unwrapJustwatch } from './unwrappers/justwatch.js'
import { unwrapKaskus } from './unwrappers/kaskus.js'
import { unwrapKleinanzeigen } from './unwrappers/kleinanzeigen.js'
import { unwrapKlix } from './unwrappers/klix.js'
import { unwrapKlook } from './unwrappers/klook.js'
import { unwrapLadbibleImage } from './unwrappers/ladbibleImage.js'
import { unwrapLazada } from './unwrappers/lazada.js'
import { unwrapLd246 } from './unwrappers/ld246.js'
import { unwrapLemmyImageProxy } from './unwrappers/lemmyImageProxy.js'
import { unwrapLetscast } from './unwrappers/letscast.js'
import { unwrapLeverAnalytics } from './unwrappers/leverAnalytics.js'
import { unwrapLineShare } from './unwrappers/lineShare.js'
import { unwrapLinkA } from './unwrappers/linkA.js'
import { unwrapLinkAImage } from './unwrappers/linkAImage.js'
import { unwrapLinkconnector } from './unwrappers/linkconnector.js'
import { unwrapLinkedin } from './unwrappers/linkedin.js'
import { unwrapLinkedinShare } from './unwrappers/linkedinShare.js'
import { unwrapLinksynergy } from './unwrappers/linksynergy.js'
import { unwrapLinktrust } from './unwrappers/linktrust.js'
import { unwrapLinkwise } from './unwrappers/linkwise.js'
import { unwrapListingsToLeads } from './unwrappers/listingsToLeads.js'
import { unwrapLivedoorBlogLink } from './unwrappers/livedoorBlogLink.js'
import { unwrapLivedoorReader } from './unwrappers/livedoorReader.js'
import { unwrapLivejournal } from './unwrappers/livejournal.js'
import { unwrapLnkam } from './unwrappers/lnkam.js'
import { unwrapLocaweb } from './unwrappers/locaweb.js'
import { unwrapLocWebArchive } from './unwrappers/locWebArchive.js'
import { unwrapLogicboard } from './unwrappers/logicboard.js'
import { unwrapLoginbereich } from './unwrappers/loginbereich.js'
import { unwrapMagellan } from './unwrappers/magellan.js'
import { unwrapMagnetmail } from './unwrappers/magnetmail.js'
import { unwrapMail2easy } from './unwrappers/mail2easy.js'
import { unwrapMailchimp } from './unwrappers/mailchimp.js'
import { unwrapMailchimpImage } from './unwrappers/mailchimpImage.js'
import { unwrapMailinblack } from './unwrappers/mailinblack.js'
import { unwrapMailjet } from './unwrappers/mailjet.js'
import { unwrapMailpanion } from './unwrappers/mailpanion.js'
import { unwrapMailpgn } from './unwrappers/mailpgn.js'
import { unwrapMailRu } from './unwrappers/mailRu.js'
import { unwrapMailRuLink } from './unwrappers/mailRuLink.js'
import { unwrapMailRuShare } from './unwrappers/mailRuShare.js'
import { unwrapMailstat } from './unwrappers/mailstat.js'
import { unwrapMailtrack } from './unwrappers/mailtrack.js'
import { unwrapMandrill } from './unwrappers/mandrill.js'
import { unwrapMarketwire } from './unwrappers/marketwire.js'
import { unwrapMcas } from './unwrappers/mcas.js'
import { unwrapMedium } from './unwrappers/medium.js'
import { unwrapMegalodon } from './unwrappers/megalodon.js'
import { unwrapMeneameSubmit } from './unwrappers/meneameSubmit.js'
import { unwrapMeweShare } from './unwrappers/meweShare.js'
import { unwrapMicroBlogImage } from './unwrappers/microBlogImage.js'
import { unwrapMicrosoftDownloads } from './unwrappers/microsoftDownloads.js'
import { unwrapMicrosoftTranslator } from './unwrappers/microsoftTranslator.js'
import { unwrapMimecast } from './unwrappers/mimecast.js'
import { unwrapMinistryCloud } from './unwrappers/ministryCloud.js'
import { unwrapMintDownloads } from './unwrappers/mintDownloads.js'
import { unwrapMintFeeder } from './unwrappers/mintFeeder.js'
import { unwrapMixShare } from './unwrappers/mixShare.js'
import { unwrapMixx } from './unwrappers/mixx.js'
import { unwrapMoapi } from './unwrappers/moapi.js'
import { unwrapMohtwize } from './unwrappers/mohtwize.js'
import { unwrapMorss } from './unwrappers/morss.js'
import { unwrapMoshimo } from './unwrappers/moshimo.js'
import { unwrapMozillaOutgoing } from './unwrappers/mozillaOutgoing.js'
import { unwrapMyAolFeeds } from './unwrappers/myAolFeeds.js'
import { unwrapMyNewsletterBuilder } from './unwrappers/myNewsletterBuilder.js'
import { unwrapMyspaceShare } from './unwrappers/myspaceShare.js'
import { unwrapNarrativ } from './unwrappers/narrativ.js'
import { unwrapNativo } from './unwrappers/nativo.js'
import { unwrapNatlibNz } from './unwrappers/natlibNz.js'
import { unwrapNaverImage } from './unwrappers/naverImage.js'
import { unwrapNaverMatomeImage } from './unwrappers/naverMatomeImage.js'
import { unwrapNaverOutgoing } from './unwrappers/naverOutgoing.js'
import { unwrapNaverSearchImage } from './unwrappers/naverSearchImage.js'
import { unwrapNcls } from './unwrappers/ncls.js'
import { unwrapNdlWarp } from './unwrappers/ndlWarp.js'
import { unwrapNetaffiliation } from './unwrappers/netaffiliation.js'
import { unwrapNetcentrum } from './unwrappers/netcentrum.js'
import { unwrapNetlifyImage } from './unwrappers/netlifyImage.js'
import { unwrapNetvibes } from './unwrappers/netvibes.js'
import { unwrapNewsGator } from './unwrappers/newsGator.js'
import { unwrapNewsvine } from './unwrappers/newsvine.js'
import { unwrapNewswire } from './unwrappers/newswire.js'
import { unwrapNextImage } from './unwrappers/nextImage.js'
import { unwrapNicoMs } from './unwrappers/nicoMs.js'
import { unwrapNiftyClink } from './unwrappers/niftyClink.js'
import { unwrapNimble } from './unwrappers/nimble.js'
import { unwrapNlaWebarchive } from './unwrappers/nlaWebarchive.js'
import { unwrapNodeseek } from './unwrappers/nodeseek.js'
import { unwrapNotionImage } from './unwrappers/notionImage.js'
import { unwrapNuxtImage } from './unwrappers/nuxtImage.js'
import { unwrapNytimesAds } from './unwrappers/nytimesAds.js'
import { unwrapOfficeViewer } from './unwrappers/officeViewer.js'
import { unwrapOkRu } from './unwrappers/okRu.js'
import { unwrapOkShare } from './unwrappers/okShare.js'
import { unwrapOp3 } from './unwrappers/op3.js'
import { unwrapOpenAthens } from './unwrappers/openAthens.js'
import { unwrapOptimole } from './unwrappers/optimole.js'
import { unwrapOrkut } from './unwrappers/orkut.js'
import { unwrapOschina } from './unwrappers/oschina.js'
import { unwrapOsnova } from './unwrappers/osnova.js'
import { unwrapOutlookSafelinks } from './unwrappers/outlookSafelinks.js'
import { unwrapOutlookWebAccess } from './unwrappers/outlookWebAccess.js'
import { unwrapOverblog } from './unwrappers/overblog.js'
import { unwrapOverblogImage } from './unwrappers/overblogImage.js'
import { unwrapPageflakes } from './unwrappers/pageflakes.js'
import { unwrapPagefreezer } from './unwrappers/pagefreezer.js'
import { unwrapPartnerAds } from './unwrappers/partnerAds.js'
import { unwrapPartnerize } from './unwrappers/partnerize.js'
import { unwrapPbs } from './unwrappers/pbs.js'
import { unwrapPhilpapers } from './unwrappers/philpapers.js'
import { unwrapPikabu } from './unwrappers/pikabu.js'
import { unwrapPingFm } from './unwrappers/pingFm.js'
import { unwrapPinterest } from './unwrappers/pinterest.js'
import { unwrapPinterestPin } from './unwrappers/pinterestPin.js'
import { unwrapPipedrive } from './unwrappers/pipedrive.js'
import { unwrapPlayerFm } from './unwrappers/playerFm.js'
import { unwrapPocket } from './unwrappers/pocket.js'
import { unwrapPocketImage } from './unwrappers/pocketImage.js'
import { unwrapPocketSave } from './unwrappers/pocketSave.js'
import { unwrapPodcastAddict } from './unwrappers/podcastAddict.js'
import { unwrapPodcastReady } from './unwrappers/podcastReady.js'
import { unwrapPodcorn } from './unwrappers/podcorn.js'
import { unwrapPodder } from './unwrappers/podder.js'
import { unwrapPodigee } from './unwrappers/podigee.js'
import { unwrapPodkite } from './unwrappers/podkite.js'
import { unwrapPodroll } from './unwrappers/podroll.js'
import { unwrapPodscribe } from './unwrappers/podscribe.js'
import { unwrapPodsights } from './unwrappers/podsights.js'
import { unwrapPodtrac } from './unwrappers/podtrac.js'
import { unwrapPodup } from './unwrappers/podup.js'
import { unwrapPostAffiliatePro } from './unwrappers/postAffiliatePro.js'
import { unwrapPostmark } from './unwrappers/postmark.js'
import { unwrapPrezly } from './unwrappers/prezly.js'
import { unwrapPriceGrabber } from './unwrappers/priceGrabber.js'
import { unwrapPrNewswire } from './unwrappers/prNewswire.js'
import { unwrapPromoJukebox } from './unwrappers/promoJukebox.js'
import { unwrapProofpointIsolation } from './unwrappers/proofpointIsolation.js'
import { unwrapProofpointV1 } from './unwrappers/proofpointV1.js'
import { unwrapProofpointV2 } from './unwrappers/proofpointV2.js'
import { unwrapProofpointV3 } from './unwrappers/proofpointV3.js'
import { unwrapPrweb } from './unwrappers/prweb.js'
import { unwrapPrxPlayer } from './unwrappers/prxPlayer.js'
import { unwrapQqMailReader } from './unwrappers/qqMailReader.js'
import { unwrapQqPc } from './unwrappers/qqPc.js'
import { unwrapQqSupport } from './unwrappers/qqSupport.js'
import { unwrapQualityClick } from './unwrappers/qualityClick.js'
import { unwrapQwantImage } from './unwrappers/qwantImage.js'
import { unwrapQzoneShare } from './unwrappers/qzoneShare.js'
import { unwrapRakutenAffiliate } from './unwrappers/rakutenAffiliate.js'
import { unwrapRakutenBanner } from './unwrappers/rakutenBanner.js'
import { unwrapRamblerMail } from './unwrappers/ramblerMail.js'
import { unwrapReadability } from './unwrappers/readability.js'
import { unwrapRebelmouse } from './unwrappers/rebelmouse.js'
import { unwrapRecruitics } from './unwrappers/recruitics.js'
import { unwrapRedditMedia } from './unwrappers/redditMedia.js'
import { unwrapRedditOut } from './unwrappers/redditOut.js'
import { unwrapRedditSubmit } from './unwrappers/redditSubmit.js'
import { unwrapRediffmail } from './unwrappers/rediffmail.js'
import { unwrapRedirectingat } from './unwrappers/redirectingat.js'
import { unwrapRemovePaywall } from './unwrappers/removePaywall.js'
import { unwrapResearchgate } from './unwrappers/researchgate.js'
import { unwrapReverbnation } from './unwrappers/reverbnation.js'
import { unwrapReviveAdserver } from './unwrappers/reviveAdserver.js'
import { unwrapRssBoardValidator } from './unwrappers/rssBoardValidator.js'
import { unwrapSalesdoubler } from './unwrappers/salesdoubler.js'
import { unwrapSalesflare } from './unwrappers/salesflare.js'
import { unwrapSalesforceiq } from './unwrappers/salesforceiq.js'
import { unwrapSaleshandy } from './unwrappers/saleshandy.js'
import { unwrapSalsa } from './unwrappers/salsa.js'
import { unwrapSamuraiClick } from './unwrappers/samuraiClick.js'
import { unwrapSapHelp } from './unwrappers/sapHelp.js'
import { unwrapSapoImage } from './unwrappers/sapoImage.js'
import { unwrapSbsAd } from './unwrappers/sbsAd.js'
import { unwrapSciHub } from './unwrappers/sciHub.js'
import { unwrapSeesaaAffiliate } from './unwrappers/seesaaAffiliate.js'
import { unwrapSeesaaDownload } from './unwrappers/seesaaDownload.js'
import { unwrapSegmentfault } from './unwrappers/segmentfault.js'
import { unwrapSerendipity } from './unwrappers/serendipity.js'
import { unwrapShareaholic } from './unwrappers/shareaholic.js'
import { unwrapShareasale } from './unwrappers/shareasale.js'
import { unwrapShareit } from './unwrappers/shareit.js'
import { unwrapShareOpenly } from './unwrappers/shareOpenly.js'
import { unwrapShopstyle } from './unwrappers/shopstyle.js'
import { unwrapShortpixel } from './unwrappers/shortpixel.js'
import { unwrapSidearmImage } from './unwrappers/sidearmImage.js'
import { unwrapSinaRss } from './unwrappers/sinaRss.js'
import { unwrapSkimlinks } from './unwrappers/skimlinks.js'
import { unwrapSkyrock } from './unwrappers/skyrock.js'
import { unwrapSlack } from './unwrappers/slack.js'
import { unwrapSlackImage } from './unwrappers/slackImage.js'
import { unwrapSlashdotBookmark } from './unwrappers/slashdotBookmark.js'
import { unwrapSlickdeals } from './unwrappers/slickdeals.js'
import { unwrapSmartAdserver } from './unwrappers/smartAdserver.js'
import { unwrapSmartredirect } from './unwrappers/smartredirect.js'
import { unwrapSmry } from './unwrappers/smry.js'
import { unwrapSophos } from './unwrappers/sophos.js'
import { unwrapSoSearch } from './unwrappers/soSearch.js'
import { unwrapSoundcloud } from './unwrappers/soundcloud.js'
import { unwrapSoundOn } from './unwrappers/soundOn.js'
import { unwrapSoundstack } from './unwrappers/soundstack.js'
import { unwrapSpiegelConsent } from './unwrappers/spiegelConsent.js'
import { unwrapSquarespaceEmail } from './unwrappers/squarespaceEmail.js'
import { unwrapSspai } from './unwrappers/sspai.js'
import { unwrapStartpageImage } from './unwrappers/startpageImage.js'
import { unwrapStaticallyImage } from './unwrappers/staticallyImage.js'
import { unwrapStay22 } from './unwrappers/stay22.js'
import { unwrapSteamLinkfilter } from './unwrappers/steamLinkfilter.js'
import { unwrapSteemitImage } from './unwrappers/steemitImage.js'
import { unwrapStitcher } from './unwrappers/stitcher.js'
import { unwrapStorify } from './unwrappers/storify.js'
import { unwrapStreak } from './unwrappers/streak.js'
import { unwrapStreamsend } from './unwrappers/streamsend.js'
import { unwrapStumbleupon } from './unwrappers/stumbleupon.js'
import { unwrapStumbleuponSubmit } from './unwrappers/stumbleuponSubmit.js'
import { unwrapSublimeStore } from './unwrappers/sublimeStore.js'
import { unwrapSubscribeByEmail } from './unwrappers/subscribeByEmail.js'
import { unwrapSubscribeOnAndroid } from './unwrappers/subscribeOnAndroid.js'
import { unwrapSubscribeRu } from './unwrappers/subscribeRu.js'
import { unwrapSubstack } from './unwrappers/substack.js'
import { unwrapSurly } from './unwrappers/surly.js'
import { unwrapSurugaya } from './unwrappers/surugaya.js'
import { unwrapSwap } from './unwrappers/swap.js'
import { unwrapSymantecClicktime } from './unwrappers/symantecClicktime.js'
import { unwrapSymplicity } from './unwrappers/symplicity.js'
import { unwrapTapatalk } from './unwrappers/tapatalk.js'
import { unwrapTargetCircle } from './unwrappers/targetCircle.js'
import { unwrapTaringa } from './unwrappers/taringa.js'
import { unwrapTaringaImage } from './unwrappers/taringaImage.js'
import { unwrapTeacup } from './unwrappers/teacup.js'
import { unwrapTechnoratiFaves } from './unwrappers/technoratiFaves.js'
import { unwrapTelegramIv } from './unwrappers/telegramIv.js'
import { unwrapTelegramShare } from './unwrappers/telegramShare.js'
import { unwrapTheRegister } from './unwrappers/theRegister.js'
import { unwrapThreads } from './unwrappers/threads.js'
import { unwrapThreadsIntent } from './unwrappers/threadsIntent.js'
import { unwrapThumbor } from './unwrappers/thumbor.js'
import { unwrapTiktok } from './unwrappers/tiktok.js'
import { unwrapTimeIncImage } from './unwrappers/timeIncImage.js'
import { unwrapTitanhqLinklock } from './unwrappers/titanhqLinklock.js'
import { unwrapTmgrupImage } from './unwrappers/tmgrupImage.js'
import { unwrapTopsec } from './unwrappers/topsec.js'
import { unwrapToucharcade } from './unwrappers/toucharcade.js'
import { unwrapTracdelight } from './unwrappers/tracdelight.js'
import { unwrapTradedoubler } from './unwrappers/tradedoubler.js'
import { unwrapTradetracker } from './unwrappers/tradetracker.js'
import { unwrapTravelpayouts } from './unwrappers/travelpayouts.js'
import { unwrapTrendMicro } from './unwrappers/trendMicro.js'
import { unwrapTriplelift } from './unwrappers/triplelift.js'
import { unwrapTrustwaveScanmail } from './unwrappers/trustwaveScanmail.js'
import { unwrapTrxHub } from './unwrappers/trxHub.js'
import { unwrapTumblr } from './unwrappers/tumblr.js'
import { unwrapTumblrConsent } from './unwrappers/tumblrConsent.js'
import { unwrapTumblrShare } from './unwrappers/tumblrShare.js'
import { unwrapTwitterIntent } from './unwrappers/twitterIntent.js'
import { unwrapTwitterRedirect } from './unwrappers/twitterRedirect.js'
import { unwrapTwoCheckout } from './unwrappers/twoCheckout.js'
import { unwrapUcoz } from './unwrappers/ucoz.js'
import { unwrapUinterbox } from './unwrappers/uinterbox.js'
import { unwrapUkgwa } from './unwrappers/ukgwa.js'
import { unwrapUkWebArchive } from './unwrappers/ukWebArchive.js'
import { unwrapUnescoWebArchive } from './unwrappers/unescoWebArchive.js'
import { unwrapUnhcrWebArchive } from './unwrappers/unhcrWebArchive.js'
import { unwrapUnisender } from './unwrappers/unisender.js'
import { unwrapUpAudio } from './unwrappers/upAudio.js'
import { unwrapVadeSecure } from './unwrappers/vadeSecure.js'
import { unwrapValuecommerce } from './unwrappers/valuecommerce.js'
import { unwrapValuePress } from './unwrappers/valuePress.js'
import { unwrapVanilla } from './unwrappers/vanilla.js'
import { unwrapVbulletin } from './unwrappers/vbulletin.js'
import { unwrapVefsafn } from './unwrappers/vefsafn.js'
import { unwrapVercelImage } from './unwrappers/vercelImage.js'
import { unwrapVgWort } from './unwrappers/vgWort.js'
import { unwrapViglink } from './unwrappers/viglink.js'
import { unwrapVirgool } from './unwrappers/virgool.js'
import { unwrapVisibli } from './unwrappers/visibli.js'
import { unwrapVkAway } from './unwrappers/vkAway.js'
import { unwrapVkShare } from './unwrappers/vkShare.js'
import { unwrapVocus } from './unwrappers/vocus.js'
import { unwrapVoxnest } from './unwrappers/voxnest.js'
import { unwrapVpixl } from './unwrappers/vpixl.js'
import { unwrapVuture } from './unwrappers/vuture.js'
import { unwrapW3cFeedValidator } from './unwrappers/w3cFeedValidator.js'
import { unwrapWashingtonPostConsent } from './unwrappers/washingtonPostConsent.js'
import { unwrapWashingtonPostImage } from './unwrappers/washingtonPostImage.js'
import { unwrapWebArchive } from './unwrappers/webArchive.js'
import { unwrapWebcitation } from './unwrappers/webcitation.js'
import { unwrapWebgains } from './unwrappers/webgains.js'
import { unwrapWebharvest } from './unwrappers/webharvest.js'
import { unwrapWeibo } from './unwrappers/weibo.js'
import { unwrapWeiboShare } from './unwrappers/weiboShare.js'
import { unwrapWeserv } from './unwrappers/weserv.js'
import { unwrapWikidot } from './unwrappers/wikidot.js'
import { unwrapWikiwix } from './unwrappers/wikiwix.js'
import { unwrapWikizero } from './unwrappers/wikizero.js'
import { unwrapWindowsLive } from './unwrappers/windowsLive.js'
import { unwrapWindowsLiveFavorites } from './unwrappers/windowsLiveFavorites.js'
import { unwrapWindowsLiveShare } from './unwrappers/windowsLiveShare.js'
import { unwrapWordpressEmail } from './unwrappers/wordpressEmail.js'
import { unwrapWordpressGo2 } from './unwrappers/wordpressGo2.js'
import { unwrapWordpressOembed } from './unwrappers/wordpressOembed.js'
import { unwrapWorldNomads } from './unwrappers/worldNomads.js'
import { unwrapWpcomWidgets } from './unwrappers/wpcomWidgets.js'
import { unwrapWpPoczta } from './unwrappers/wpPoczta.js'
import { unwrapWumii } from './unwrappers/wumii.js'
import { unwrapWykop } from './unwrappers/wykop.js'
import { unwrapXenforoImageProxy } from './unwrappers/xenforoImageProxy.js'
import { unwrapXenforoLinkProxy } from './unwrappers/xenforoLinkProxy.js'
import { unwrapXengentr } from './unwrappers/xengentr.js'
import { unwrapXianguo } from './unwrappers/xianguo.js'
import { unwrapXiaoyuzhou } from './unwrappers/xiaoyuzhou.js'
import { unwrapXimalaya } from './unwrappers/ximalaya.js'
import { unwrapXingShare } from './unwrappers/xingShare.js'
import { unwrapYahooBookmarks } from './unwrappers/yahooBookmarks.js'
import { unwrapYahooClickRedirect } from './unwrappers/yahooClickRedirect.js'
import { unwrapYahooImage } from './unwrappers/yahooImage.js'
import { unwrapYahooJapan } from './unwrappers/yahooJapan.js'
import { unwrapYahooJapanAmpViewer } from './unwrappers/yahooJapanAmpViewer.js'
import { unwrapYahooMailImage } from './unwrappers/yahooMailImage.js'
import { unwrapYahooSearch } from './unwrappers/yahooSearch.js'
import { unwrapYamm } from './unwrappers/yamm.js'
import { unwrapYandexCache } from './unwrappers/yandexCache.js'
import { unwrapYandexDocviewer } from './unwrappers/yandexDocviewer.js'
import { unwrapYandexMail } from './unwrappers/yandexMail.js'
import { unwrapYandexMailImage } from './unwrappers/yandexMailImage.js'
import { unwrapYandexTranslate } from './unwrappers/yandexTranslate.js'
import { unwrapYandexTurbo } from './unwrappers/yandexTurbo.js'
import { unwrapYelp } from './unwrappers/yelp.js'
import { unwrapYesware } from './unwrappers/yesware.js'
import { unwrapYourMembership } from './unwrappers/yourMembership.js'
import { unwrapYoutube } from './unwrappers/youtube.js'
import { unwrapYoutubeEmbed } from './unwrappers/youtubeEmbed.js'
import { unwrapZanox } from './unwrappers/zanox.js'
import { unwrapZayads } from './unwrappers/zayads.js'
import { unwrapZemanta } from './unwrappers/zemanta.js'
import { unwrapZencastr } from './unwrappers/zencastr.js'
import { unwrapZhihu } from './unwrappers/zhihu.js'
import { unwrapZix } from './unwrappers/zix.js'
import { unwrapZscalerIsolation } from './unwrappers/zscalerIsolation.js'

export {
  affiliateParams,
  campaignParams,
  clickAttributionParams,
  housekeepingParams,
  sessionIdParams,
  visitorIdParams,
}

// Applied by purifyUrl and stripTrackingParams: what tracks a person or adds nothing. A pattern is
// tested against the lowercased param name, so it must be lowercase and anchored.
export const defaultTrackingParams: Array<TrackingParam> = [
  ...clickAttributionParams,
  ...visitorIdParams,
  ...sessionIdParams,
  ...housekeepingParams,
]

// Applied by purifyUrl to the path.
export const defaultTrackingPaths: Array<TrackingPath> = [...clickAttributionPaths]

// Every known param, opt-in categories included.
export const knownTrackingParams: Array<TrackingParam> = [
  ...defaultTrackingParams,
  ...campaignParams,
  ...affiliateParams,
]

// The known names and patterns that track on every host with every value. An entry is left out,
// since its name alone would strip `sid` or `ref` everywhere.
export const knownTrackingParamLiterals: Array<string> = []
export const knownTrackingParamPatterns: Array<RegExp> = []

for (const param of knownTrackingParams) {
  if (isString(param)) {
    knownTrackingParamLiterals.push(param)
    continue
  }

  if (param instanceof RegExp) {
    knownTrackingParamPatterns.push(param)
  }
}

// Search engine and aggregator result clicks: unwrapping removes only the click logging.
export const searchClickUnwrappers: Array<UrlUnwrapper> = [
  unwrapAllblog,
  unwrapAsk,
  unwrapBing,
  unwrapDuckduckgo,
  unwrapFlipboard,
  unwrapGoogle,
  unwrapGoogleNews,
  unwrapGoogleNewsModern,
  unwrapGoogleScholar,
  unwrapHirkereso,
  unwrapInfospace,
  unwrapSoSearch,
  unwrapYahooJapan,
  unwrapYahooSearch,
]

// Link shims and leaving pages: unwrapping removes at most a platform's click count.
export const linkShimUnwrappers: Array<UrlUnwrapper> = [
  unwrap4pda,
  unwrap5chJump,
  unwrapAliyun,
  unwrapAmpCache,
  unwrapArxiv,
  unwrapBabyblog,
  unwrapBale,
  unwrapBbcGo,
  unwrapBeforeItsNews,
  unwrapBloglovin,
  unwrapBridgyFed,
  unwrapBsky,
  unwrapBytedance,
  unwrapCalendly,
  unwrapCanva,
  unwrapCsdn,
  unwrapDatalifeEngine,
  unwrapDereferer,
  unwrapDerefMail,
  unwrapDeviantartOutgoing,
  unwrapDisqus,
  unwrapDouban,
  unwrapDropbox,
  unwrapDzen,
  unwrapEvernote,
  unwrapFacebook,
  unwrapFeishu,
  unwrapFtc,
  unwrapGateSc,
  unwrapGfnLinkProxy,
  unwrapGitee,
  unwrapGoogleAmpViewer,
  unwrapGoogleMeet,
  unwrapHackerone,
  unwrapHashnode,
  unwrapHearthis,
  unwrapHorde,
  unwrapHrefLi,
  unwrapInstagram,
  unwrapInvidiousRedirect,
  unwrapInvisionNoExternalLinks,
  unwrapIrs,
  unwrapJianshuGo,
  unwrapJive,
  unwrapJuejin,
  unwrapKaskus,
  unwrapKleinanzeigen,
  unwrapKlix,
  unwrapLd246,
  unwrapLinkedin,
  unwrapLivejournal,
  unwrapLogicboard,
  unwrapMailRu,
  unwrapMedium,
  unwrapMintFeeder,
  unwrapMoapi,
  unwrapMozillaOutgoing,
  unwrapNaverOutgoing,
  unwrapNetcentrum,
  unwrapNicoMs,
  unwrapNodeseek,
  unwrapOkRu,
  unwrapOschina,
  unwrapOsnova,
  unwrapOverblog,
  unwrapPhilpapers,
  unwrapPikabu,
  unwrapPinterest,
  unwrapPocket,
  unwrapQqPc,
  unwrapQqSupport,
  unwrapRamblerMail,
  unwrapRedditOut,
  unwrapRediffmail,
  unwrapResearchgate,
  unwrapSapHelp,
  unwrapSegmentfault,
  unwrapSkyrock,
  unwrapSlack,
  unwrapSoundcloud,
  unwrapSspai,
  unwrapSteamLinkfilter,
  unwrapStumbleupon,
  unwrapTapatalk,
  unwrapThreads,
  unwrapTiktok,
  unwrapTumblr,
  unwrapTwitterRedirect,
  unwrapUcoz,
  unwrapVanilla,
  unwrapVbulletin,
  unwrapVirgool,
  unwrapVkAway,
  unwrapWeibo,
  unwrapWikidot,
  unwrapWpPoczta,
  unwrapWumii,
  unwrapXenforoLinkProxy,
  unwrapXengentr,
  unwrapYahooClickRedirect,
  unwrapYahooJapanAmpViewer,
  unwrapYandexMail,
  unwrapYelp,
  unwrapYoutube,
  unwrapYoutubeEmbed,
  unwrapZhihu,
]

// Services that have shut down: unwrapping loses nothing.
export const closedServiceUnwrappers: Array<UrlUnwrapper> = [
  unwrapAboutCom,
  unwrapAffilinet,
  unwrapAnonymTo,
  unwrapBaiduImage,
  unwrapChimpfeedr,
  unwrapChitika,
  unwrapClosedAffiliate,
  unwrapClosedDereferer,
  unwrapCnetRedirect,
  unwrapDiggReader,
  unwrapEbuzzing,
  unwrapEllo,
  unwrapFeedburnerEmailFlare,
  unwrapFeedburnerScript,
  unwrapFeedsportal,
  unwrapFirebaseDynamicLinks,
  unwrapFlattrSubmit,
  unwrapForbesWelcome,
  unwrapFurl,
  unwrapGoogleAffiliateNetwork,
  unwrapGoogleBookmarks,
  unwrapGoogleBuzz,
  unwrapGoogleCache,
  unwrapGooglePlusShare,
  unwrapGooglePodcasts,
  unwrapGoogleReader,
  unwrapGoogleReaderFrame,
  unwrapGoogleReaderShare,
  unwrapGoogleTranscoder,
  unwrapGoogleWebLight,
  unwrapGophoto,
  unwrapLivedoorBlogLink,
  unwrapLivedoorReader,
  unwrapMicrosoftDownloads,
  unwrapMicrosoftTranslator,
  unwrapMixx,
  unwrapMyAolFeeds,
  unwrapMyspaceShare,
  unwrapNaverMatomeImage,
  unwrapNewsvine,
  unwrapNytimesAds,
  unwrapOrkut,
  unwrapPageflakes,
  unwrapPingFm,
  unwrapPocketSave,
  unwrapReadability,
  unwrapSeesaaAffiliate,
  unwrapShopstyle,
  unwrapSinaRss,
  unwrapStitcher,
  unwrapStorify,
  unwrapTaringa,
  unwrapTaringaImage,
  unwrapTeacup,
  unwrapVisibli,
  unwrapWindowsLiveShare,
  unwrapYahooBookmarks,
  unwrapYandexCache,
  unwrapYandexDocviewer,
  unwrapZemanta,
]

// Consent pages in front of a site: unwrapping skips the page where a visitor sets their consent.
export const consentPageUnwrappers: Array<UrlUnwrapper> = [
  unwrapDpgConsent,
  unwrapForbesConsent,
  unwrapGoogleConsent,
  unwrapSpiegelConsent,
  unwrapTumblrConsent,
  unwrapWashingtonPostConsent,
]

// Press release wire click trackers: unwrapping removes the wire's click stats.
export const pressReleaseUnwrappers: Array<UrlUnwrapper> = [
  unwrapBusinessWire,
  unwrapMarketwire,
  unwrapNewswire,
  unwrapPrNewswire,
  unwrapPrweb,
  unwrapValuePress,
]

// Link shims that need a sign-in: unwrapping removes nothing, or a library's sign-in to the target.
export const signInShimUnwrappers: Array<UrlUnwrapper> = [
  unwrapAxigen,
  unwrapMailRuLink,
  unwrapOpenAthens,
  unwrapOutlookWebAccess,
]

// Security gateways: unwrapping skips the gateway's click-time check.
export const securityGatewayUnwrappers: Array<UrlUnwrapper> = [
  unwrapBarracudaLinkProtect,
  unwrapCheckPointHarmony,
  unwrapCiscoSecureWeb,
  unwrapEdgepilot,
  unwrapEsva,
  unwrapFireeye,
  unwrapFortimail,
  unwrapHornetsecurity,
  unwrapMailinblack,
  unwrapMcas,
  unwrapMimecast,
  unwrapOutlookSafelinks,
  unwrapProofpointIsolation,
  unwrapProofpointV1,
  unwrapProofpointV2,
  unwrapProofpointV3,
  unwrapSophos,
  unwrapSymantecClicktime,
  unwrapTitanhqLinklock,
  unwrapTopsec,
  unwrapTrendMicro,
  unwrapTrustwaveScanmail,
  unwrapVadeSecure,
  unwrapZix,
  unwrapZscalerIsolation,
]

// Email and newsletter click trackers: unwrapping removes the sender's click stats.
export const emailTrackingUnwrappers: Array<UrlUnwrapper> = [
  unwrapAceml,
  unwrapAmazonSes,
  unwrapAugure,
  unwrapBananatag,
  unwrapBuzzstream,
  unwrapCaLegislature,
  unwrapClevercomm,
  unwrapCloudhq,
  unwrapCloze,
  unwrapConstantContact,
  unwrapContactMonkey,
  unwrapCse360,
  unwrapDeployer,
  unwrapDirectMail,
  unwrapDyn,
  unwrapElasticEmail,
  unwrapFanbridge,
  unwrapGlueUp,
  unwrapGovdelivery,
  unwrapGroupMail,
  unwrapHellohq,
  unwrapHubspotSidekick,
  unwrapIcptrack,
  unwrapIgafnl,
  unwrapIntranetQuorum,
  unwrapLeverAnalytics,
  unwrapLocaweb,
  unwrapMagnetmail,
  unwrapMail2easy,
  unwrapMailchimp,
  unwrapMailjet,
  unwrapMailpanion,
  unwrapMailpgn,
  unwrapMailstat,
  unwrapMailtrack,
  unwrapMandrill,
  unwrapMyNewsletterBuilder,
  unwrapNimble,
  unwrapPipedrive,
  unwrapPostmark,
  unwrapPrezly,
  unwrapPromoJukebox,
  unwrapReverbnation,
  unwrapSalesflare,
  unwrapSalesforceiq,
  unwrapSaleshandy,
  unwrapSalsa,
  unwrapSquarespaceEmail,
  unwrapStreak,
  unwrapStreamsend,
  unwrapSubscribeRu,
  unwrapSubstack,
  unwrapSymplicity,
  unwrapUnisender,
  unwrapVocus,
  unwrapVuture,
  unwrapWordpressEmail,
  unwrapYamm,
  unwrapYesware,
  unwrapYourMembership,
]

// Affiliate links: unwrapping removes the publisher's commission.
export const affiliateUnwrappers: Array<UrlUnwrapper> = [
  unwrap2performant,
  unwrapA8Net,
  unwrapAccesstrade,
  unwrapAdcell,
  unwrapAdfly,
  unwrapAdfocus,
  unwrapAdmitad,
  unwrapAdrecord,
  unwrapAdtraction,
  unwrapAffilae,
  unwrapAffiliateFuture,
  unwrapAffiliatesOne,
  unwrapAffitch,
  unwrapAliexpress,
  unwrapAmazonAffiliate,
  unwrapAvantlink,
  unwrapAwin,
  unwrapBizrate,
  unwrapBolPartner,
  unwrapButton,
  unwrapBuyAt,
  unwrapBuybox,
  unwrapCake,
  unwrapCcbill,
  unwrapCjNetwork,
  unwrapCleverbridge,
  unwrapCommissionFactory,
  unwrapCommunicationads,
  unwrapConvertiser,
  unwrapCuelinks,
  unwrapDigidip,
  unwrapDigikala,
  unwrapDmmAffiliate,
  unwrapDognet,
  unwrapDuomai,
  unwrapEasyMarketing,
  unwrapEbayRover,
  unwrapEClick,
  unwrapEffiliation,
  unwrapEhub,
  unwrapEpn,
  unwrapExpediaAffiliate,
  unwrapFiverr,
  unwrapFlexoffers,
  unwrapForocoches,
  unwrapGeoriot,
  unwrapGroupon,
  unwrapGurunavi,
  unwrapHasoffers,
  unwrapImpact,
  unwrapInsiderAffiliate,
  unwrapInvolveAsia,
  unwrapJustwatch,
  unwrapKlook,
  unwrapLazada,
  unwrapLinkA,
  unwrapLinkconnector,
  unwrapLinksynergy,
  unwrapLinktrust,
  unwrapLinkwise,
  unwrapLnkam,
  unwrapLoginbereich,
  unwrapMoshimo,
  unwrapNarrativ,
  unwrapNcls,
  unwrapNetaffiliation,
  unwrapPartnerAds,
  unwrapPartnerize,
  unwrapPostAffiliatePro,
  unwrapPriceGrabber,
  unwrapQualityClick,
  // Rakuten Japan's own program, separate from the LinkSynergy network in unwrapLinksynergy.
  // Opt-in like the rest of the group: unwrapping drops the publisher's commission.
  unwrapRakutenAffiliate,
  unwrapRedirectingat,
  unwrapSalesdoubler,
  unwrapSamuraiClick,
  unwrapSbsAd,
  unwrapShareasale,
  unwrapShareit,
  unwrapSkimlinks,
  unwrapSlickdeals,
  unwrapSmartredirect,
  unwrapStay22,
  unwrapSublimeStore,
  unwrapSurly,
  unwrapSurugaya,
  unwrapTargetCircle,
  unwrapToucharcade,
  unwrapTracdelight,
  unwrapTradedoubler,
  unwrapTradetracker,
  unwrapTravelpayouts,
  unwrapTwoCheckout,
  unwrapUinterbox,
  unwrapValuecommerce,
  unwrapViglink,
  unwrapWebgains,
  unwrapWordpressGo2,
  unwrapWorldNomads,
  unwrapZanox,
]

// Ad clicks and app attribution links: unwrapping removes the click attribution.
export const advertisingUnwrappers: Array<UrlUnwrapper> = [
  unwrapAdjust,
  unwrapAppsflyerOnelink,
  unwrapApptrkr,
  unwrapBingAds,
  unwrapBitrixBanner,
  unwrapDuckduckgoAds,
  unwrapEulerian,
  unwrapFederatedMedia,
  unwrapGoogleAds,
  unwrapNativo,
  unwrapRecruitics,
  unwrapReviveAdserver,
  unwrapSmartAdserver,
  unwrapTriplelift,
]

// Site and feed click counters: unwrapping removes the site's count of which links get clicked.
export const clickCounterUnwrappers: Array<UrlUnwrapper> = [
  unwrapAwesound,
  unwrapBitrix,
  unwrapBlogmura,
  unwrapDasBlog,
  unwrapFeedblitz,
  unwrapFeedStatistics,
  unwrapFinalsite,
  unwrapIndexHu,
  unwrapListingsToLeads,
  unwrapNiftyClink,
  unwrapSerendipity,
  unwrapTheRegister,
  unwrapTrxHub,
]

// Download measurement: unwrapping removes the count of whoever is measured.
export const downloadMeasurementUnwrappers: Array<UrlUnwrapper> = [
  unwrapAcast,
  unwrapAnchor,
  unwrapArttrack,
  unwrapAusha,
  unwrapBlubrry,
  unwrapCastPlus,
  unwrapChartable,
  unwrapClaritas,
  unwrapCohst,
  unwrapDstats,
  unwrapFirstory,
  unwrapFiveByFive,
  unwrapGodcaster,
  unwrapGumball,
  unwrapLetscast,
  unwrapMagellan,
  unwrapMinistryCloud,
  unwrapMintDownloads,
  unwrapMohtwize,
  unwrapOp3,
  unwrapPbs,
  unwrapPodcorn,
  unwrapPodder,
  unwrapPodkite,
  unwrapPodroll,
  unwrapPodscribe,
  unwrapPodsights,
  unwrapPodtrac,
  unwrapPodup,
  unwrapSeesaaDownload,
  unwrapSoundOn,
  unwrapSoundstack,
  unwrapSwap,
  unwrapUpAudio,
  unwrapVgWort,
  unwrapVoxnest,
  unwrapVpixl,
  unwrapXiaoyuzhou,
  unwrapXimalaya,
  unwrapZayads,
  unwrapZencastr,
]

// Archives, proxies and viewers: unwrapping returns the live page, not the copy.
export const archiveProxyUnwrappers: Array<UrlUnwrapper> = [
  unwrap12ft,
  unwrapAnonymouse,
  unwrapArchiveToday, // Snapshot of a page at a point in time, not a redirect
  unwrapArquivo,
  unwrapBacLacWebArchive,
  unwrapBig5Gate,
  unwrapExciteTranslate,
  unwrapFreedium,
  unwrapGoogleTranslate,
  unwrapGoogleTranslateFrame,
  unwrapHanweb,
  unwrapHtmlPreview,
  unwrapHypothesisVia,
  unwrapLocWebArchive,
  unwrapMegalodon,
  unwrapNatlibNz,
  unwrapNdlWarp,
  unwrapNlaWebarchive,
  unwrapPagefreezer,
  unwrapRemovePaywall,
  unwrapSciHub,
  unwrapSmry,
  unwrapTelegramIv,
  unwrapUkgwa,
  unwrapUkWebArchive,
  unwrapUnescoWebArchive,
  unwrapUnhcrWebArchive,
  unwrapVefsafn,
  unwrapWebArchive,
  unwrapWebcitation,
  unwrapWebharvest,
  unwrapWikiwix,
  unwrapWikizero,
  unwrapYandexTranslate,
  unwrapYandexTurbo,
]

// Document viewers: unwrapping returns the document file, not the page that shows it.
export const documentViewerUnwrappers: Array<UrlUnwrapper> = [
  unwrapGoogleDocsViewer,
  unwrapOfficeViewer,
]

// Image proxies and resizers: unwrapping swaps the resized or optimized copy for the original image.
export const imageProxyUnwrappers: Array<UrlUnwrapper> = [
  unwrapAmpCacheImage,
  unwrapAolImage,
  unwrapArcXp,
  unwrapArtsyImage,
  unwrapAstroImage,
  unwrapBingImage,
  unwrapBloggerImageProxy,
  unwrapBooksImage,
  unwrapBrightspot,
  unwrapCamo,
  unwrapCloudflareImages,
  unwrapCloudimg,
  unwrapCloudinaryFetch,
  unwrapConstantContactImage,
  unwrapCourseraImage,
  unwrapDaumImage,
  unwrapDevToImage,
  unwrapDiscordImage,
  unwrapDisqusImage,
  unwrapDuckduckgoImage,
  unwrapEmbedlyImage,
  unwrapFacebookImage,
  unwrapFtImage,
  unwrapGmailImage,
  unwrapHatenaImage,
  unwrapImagekit,
  unwrapImgix,
  unwrapImgproxy,
  unwrapInvisionImageProxy,
  unwrapJetpack,
  unwrapLadbibleImage,
  unwrapLemmyImageProxy,
  unwrapLinkAImage,
  unwrapMailchimpImage,
  unwrapMicroBlogImage,
  unwrapNaverImage,
  unwrapNaverSearchImage,
  unwrapNetlifyImage,
  unwrapNextImage,
  unwrapNotionImage,
  unwrapNuxtImage,
  unwrapOptimole,
  unwrapOverblogImage,
  unwrapPocketImage,
  unwrapPodigee,
  unwrapQwantImage,
  unwrapRakutenBanner,
  unwrapRedditMedia,
  unwrapSapoImage,
  unwrapShortpixel,
  unwrapSidearmImage,
  unwrapSlackImage,
  unwrapStartpageImage,
  unwrapStaticallyImage,
  unwrapSteemitImage,
  unwrapThumbor,
  unwrapTimeIncImage,
  unwrapTmgrupImage,
  unwrapVercelImage,
  unwrapWashingtonPostImage,
  unwrapWeserv,
  unwrapXenforoImageProxy,
  unwrapYahooImage,
  unwrapYahooMailImage,
  unwrapYandexMailImage,
]

// Embed proxies: unwrapping returns the provider's page, not the site's frame around it.
export const embedProxyUnwrappers: Array<UrlUnwrapper> = [
  unwrapDrupalOembed,
  unwrapEmbedly,
  unwrapIframely,
  unwrapInvisionEmbed,
  unwrapRebelmouse,
  unwrapWpcomWidgets,
]

// Embed APIs, endpoints that return data about a page: unwrapping returns the page, not the data
// about it.
export const embedApiUnwrappers: Array<UrlUnwrapper> = [unwrapWordpressOembed]

// Share and bookmark buttons: unwrapping returns the shared page, not the form that shares it.
export const shareIntentUnwrappers: Array<UrlUnwrapper> = [
  unwrapAddThis,
  unwrapAddToAny,
  unwrapBlinkList,
  unwrapBloggerBlogThis,
  unwrapBuffer,
  unwrapDelicious,
  unwrapDiasporaShare,
  unwrapDiggSubmit,
  unwrapDiigoPost,
  unwrapEvernoteClip,
  unwrapFacebookShare,
  unwrapFlipboardShare,
  unwrapFriendFeed,
  unwrapGabCompose,
  unwrapGettrShare,
  unwrapGoogleAlertsShare,
  unwrapHackerNewsSubmit,
  unwrapHatenaBookmark,
  unwrapInstapaperSave,
  unwrapLineShare,
  unwrapLinkedinShare,
  unwrapMailRuShare,
  unwrapMeneameSubmit,
  unwrapMeweShare,
  unwrapMixShare,
  unwrapOkShare,
  unwrapPinterestPin,
  unwrapQzoneShare,
  unwrapRedditSubmit,
  unwrapShareaholic,
  unwrapShareOpenly,
  unwrapSlashdotBookmark,
  unwrapStumbleuponSubmit,
  unwrapTechnoratiFaves,
  unwrapTelegramShare,
  unwrapThreadsIntent,
  unwrapTumblrShare,
  unwrapTwitterIntent,
  unwrapVkShare,
  unwrapWeiboShare,
  unwrapWindowsLiveFavorites,
  unwrapWykop,
  unwrapXingShare,
]

// Subscribe buttons, and players and app pages carrying a feed: unwrapping returns the feed, not
// the reader's or app's page that adds or plays it.
export const subscribeIntentUnwrappers: Array<UrlUnwrapper> = [
  unwrapAddToAnySubscribe,
  unwrapAddToMyYahoo,
  unwrapAntennaPod,
  unwrapAnytimePlayer,
  unwrapBloglines,
  unwrapFeedland,
  unwrapFeedly,
  unwrapInoreader,
  unwrapNetvibes,
  unwrapNewsGator,
  unwrapPlayerFm,
  unwrapPodcastAddict,
  unwrapPodcastReady,
  unwrapPrxPlayer,
  unwrapQqMailReader,
  unwrapSubscribeByEmail,
  unwrapSubscribeOnAndroid,
  unwrapWindowsLive,
  unwrapXianguo,
]

// Feed validators, viewers and full-text proxies: unwrapping returns the feed the tool was
// given, not the tool's view of it.
export const feedToolUnwrappers: Array<UrlUnwrapper> = [
  unwrapFeed2js,
  unwrapFeedValidator,
  unwrapMorss,
  unwrapRssBoardValidator,
  unwrapW3cFeedValidator,
]

// Any host carrying an http url in a url-named param or glued into its path: unwrapping removes the
// link's own page, whatever it is, a redirect or a page that takes the url as an argument.
export const genericCarrierUnwrappers: Array<UrlUnwrapper> = [
  unwrapGenericCarrier,
  unwrapGenericPathCarrier,
]

export const defaultUnwrappers: Array<UrlUnwrapper> = [
  ...searchClickUnwrappers,
  ...linkShimUnwrappers,
  ...closedServiceUnwrappers,
  ...consentPageUnwrappers,
]
