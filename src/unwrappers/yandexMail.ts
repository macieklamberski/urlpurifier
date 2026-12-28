import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// Yandex Mail link redirect (mail.yandex.<TLD>/re.jsx?l=<base64url>&h=<signature>) and its older
// form (mail.yandex.<TLD>/r?url=<target>).
export const unwrapYandexMail = createQueryUnwrapper({
  shapes: [
    {
      brands: 'yandex',
      match: /^mail\.yandex\./,
      path: '/re.jsx',
      params: 'l',
      decode: decodeBase64Url,
    },
    { brands: 'yandex', match: /^mail\.yandex\./, path: '/r', params: 'url' },
  ],
})
