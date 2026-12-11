import { createQueryUnwrapper } from '../utils/factories.js'

// VK share (vk.com/share.php?url=<page>, also on vk.ru, the www. and new. hosts, and the old
// vkontakte.ru). The title=, description=, image= and comment= beside it never carry the page.
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapVkShare = createQueryUnwrapper({
  hosts: ['vk.com', 'new.vk.com', 'vk.ru', 'vkontakte.ru'],
  path: '/share.php',
  params: ['url'],
  ignoreLinkFragment: true,
})
