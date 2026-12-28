import { createQueryUnwrapper } from '../utils/factories.js'

// Google Alerts share link (www.google.com/alerts/share?ru=<page>&ss=<network>), which redirects to
// the share form of the network `ss` names.
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapGoogleAlertsShare = createQueryUnwrapper({
  brands: 'google',
  path: '/alerts/share',
  params: 'ru',
  ignoreLinkFragment: true,
})
