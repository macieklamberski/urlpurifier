import { createQueryUnwrapper } from '../utils/factories.js'

// Yandex Docviewer redirect for a link inside a shown document
// (docviewer.yandex.ru/r.xml?sk=<key>&url=<target>, also on docviewer.yandex.com). The viewer still
// works, but the redirect is gone: the link answers that no such page exists.
export const unwrapYandexDocviewer = createQueryUnwrapper({
  hosts: ['docviewer.yandex.ru', 'docviewer.yandex.com'],
  path: '/r.xml',
  params: 'url',
})
