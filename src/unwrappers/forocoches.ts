import { createQueryUnwrapper } from '../utils/factories.js'

// Forocoches forum outbound link (forocoches.com/link.php?url=<target>), a page that names the
// target, or for an amazon.es target a redirect that adds the forum's affiliate tag.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapForocoches = createQueryUnwrapper({
  hosts: ['forocoches.com', 'm.forocoches.com'],
  path: '/link.php',
  params: 'url',
})
