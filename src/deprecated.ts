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

/** @deprecated Use `purifyUrl` instead. Removed in 4.0.0. */
export const cleanUrl = purifyUrl

/** @deprecated Use `PurifyUrlOptions` instead. Removed in 4.0.0. */
export type CleanUrlOptions = PurifyUrlOptions

/** @deprecated Use `createQueryUnwrapper` instead. Removed in 4.0.0. */
export const createParamExtractor = createQueryUnwrapper

/** @deprecated Use `QueryUnwrapperConfig` instead. Removed in 4.0.0. */
export type ParamExtractorConfig = QueryUnwrapperConfig

/** @deprecated Use `knownTrackingParamLiterals` instead. Removed in 4.0.0. */
export const trackingParamsLiterals = knownTrackingParamLiterals

/** @deprecated Use `knownTrackingParamPatterns` instead. Removed in 4.0.0. */
export const trackingParamsPatterns = knownTrackingParamPatterns

/** @deprecated Use `sessionIdParams` instead. Removed in 4.0.0. */
export const sessionParams = sessionIdParams

/** @deprecated Use `unwrapBsky` instead. Removed in 4.0.0. */
export const unwrapBlueskyRedirect = unwrapBsky

/** @deprecated Use `unwrapFacebook` instead. Removed in 4.0.0. */
export const unwrapFacebookShim = unwrapFacebook

/** @deprecated Use `unwrapInstagram` instead. Removed in 4.0.0. */
export const unwrapInstagramShim = unwrapInstagram

/** @deprecated Use `unwrapThreads` instead. Removed in 4.0.0. */
export const unwrapThreadsShim = unwrapThreads

/** @deprecated Use `unwrapYoutube` instead. Removed in 4.0.0. */
export const unwrapYouTube = unwrapYoutube
