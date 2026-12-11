// Names renamed before 4.0, kept as aliases until then.
import { purifyUrl } from './clean.js'
import {
  knownTrackingParamLiterals,
  knownTrackingParamPatterns,
  sessionIdParams,
} from './defaults.js'
import type { PurifyUrlOptions } from './types.js'
import { unwrapBsky } from './unwrappers/bsky.js'
import { unwrapFacebook } from './unwrappers/facebook.js'
import { unwrapInstagram } from './unwrappers/instagram.js'
import { unwrapThreads } from './unwrappers/threads.js'
import { unwrapYoutube } from './unwrappers/youtube.js'
import type { QueryUnwrapperConfig } from './utils/factories.js'
import { createQueryUnwrapper } from './utils/factories.js'

/** @deprecated Use `purifyUrl` instead. */
export const cleanUrl = purifyUrl

/** @deprecated Use `PurifyUrlOptions` instead. */
export type CleanUrlOptions = PurifyUrlOptions

/** @deprecated Use `createQueryUnwrapper` instead. */
export const createParamExtractor = createQueryUnwrapper

/** @deprecated Use `QueryUnwrapperConfig` instead. */
export type ParamExtractorConfig = QueryUnwrapperConfig

/** @deprecated Use `knownTrackingParamLiterals` instead. */
export const trackingParamsLiterals = knownTrackingParamLiterals

/** @deprecated Use `knownTrackingParamPatterns` instead. */
export const trackingParamsPatterns = knownTrackingParamPatterns

/** @deprecated Use `sessionIdParams` instead. */
export const sessionParams = sessionIdParams

/** @deprecated Use `unwrapBsky` instead. */
export const unwrapBlueskyRedirect = unwrapBsky

/** @deprecated Use `unwrapFacebook` instead. */
export const unwrapFacebookShim = unwrapFacebook

/** @deprecated Use `unwrapInstagram` instead. */
export const unwrapInstagramShim = unwrapInstagram

/** @deprecated Use `unwrapThreads` instead. */
export const unwrapThreadsShim = unwrapThreads

/** @deprecated Use `unwrapYoutube` instead. */
export const unwrapYouTube = unwrapYoutube
