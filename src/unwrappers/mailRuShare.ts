import { createQueryUnwrapper } from '../utils/factories.js'

// Mail.ru share form (connect.mail.ru/share?share_url=<page>, also ?url=).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapMailRuShare = createQueryUnwrapper({
  hosts: 'connect.mail.ru',
  path: '/share',
  params: ['share_url', 'url'],
  ignoreLinkFragment: true,
})
