import { createQueryUnwrapper } from '../utils/factories.js'

const welcomePathRegex = /^\/forbes\/welcome\/?$/i

// Forbes welcome page, an ad shown before the article (www.forbes.com/forbes/welcome/?toURL=
// <article>). The page answers 404.
export const unwrapForbesWelcome = createQueryUnwrapper({
  hosts: 'www.forbes.com',
  path: welcomePathRegex,
  params: 'toURL',
  ignoreLinkFragment: true, // A stamp of the visit, such as `#586e38b4567f`
})
