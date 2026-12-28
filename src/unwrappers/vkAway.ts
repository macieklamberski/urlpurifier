import { createQueryUnwrapper } from '../utils/factories.js'

// VK away redirect (vk.com/away.php?to=<target>), also on vk.ru, the m. and new. hosts, VK
// Video's vkvideo.ru, and VK's old domain vkontakte.ru.
export const unwrapVkAway = createQueryUnwrapper({
  hosts: ['vk.com', 'vk.ru', 'm.vk.com', 'new.vk.com', 'm.vk.ru', 'vkontakte.ru', 'vkvideo.ru'],
  path: '/away.php',
  params: ['to'],
})
