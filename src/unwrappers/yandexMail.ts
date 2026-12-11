import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// Yandex Mail link redirect (mail.yandex.<TLD>/re.jsx?l=<base64url>&h=<signature>).
export const unwrapYandexMail = createQueryUnwrapper({
  brands: 'yandex',
  match: /^mail\.yandex\./,
  path: '/re.jsx',
  params: ['l'],
  decode: decodeBase64Url,
})
