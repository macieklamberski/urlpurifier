import { createQueryUnwrapper } from '../utils/factories.js'

// Yandex's cached copy of a page (hghltd.yandex.net/yandbtm?url=<target>, also on
// hghltd.yandex.ru). The first host has no address, and the second answers 404.
export const unwrapYandexCache = createQueryUnwrapper({
  hosts: ['hghltd.yandex.net', 'hghltd.yandex.ru'],
  path: '/yandbtm',
  params: 'url',
})
