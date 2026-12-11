import { createQueryUnwrapper } from '../utils/factories.js'

// MyCommerce Share-it affiliate link (www.shareit.com/affiliate.html?affiliateid=<id>&target=
// <target>, also on esd.element5.com and secure.shareit.com/shareit/affiliate.html).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapShareit = createQueryUnwrapper({
  shapes: [
    { hosts: ['shareit.com', 'esd.element5.com'], path: '/affiliate.html', params: 'target' },
    { hosts: 'secure.shareit.com', path: '/shareit/affiliate.html', params: 'target' },
  ],
})
