import { createQueryUnwrapper } from '../utils/factories.js'

// Yandex's cached copy of a page (hghltd.yandex.net/yandbtm?url=<target>). The host has no address.
export const unwrapYandexCache = createQueryUnwrapper({
  hosts: 'hghltd.yandex.net',
  path: '/yandbtm',
  params: 'url',
})
