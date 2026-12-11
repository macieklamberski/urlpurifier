import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper, getBrandHostCheck } from '../utils.js'

// Yandex Mail link redirect (mail.yandex.<TLD>/re.jsx?l=<base64url>&h=<signature>).
export const unwrapYandexMail = createQueryUnwrapper({
  brands: 'yandex',
  match: getBrandHostCheck('yandex', /^mail\.$/),
  path: '/re.jsx',
  params: ['l'],
  decode: decodeBase64Url,
})
