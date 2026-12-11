import { decodeBase64Url } from 'trousse'
import { brandEndingPattern, createQueryUnwrapper } from '../utils.js'

// Yandex Mail link redirect (mail.yandex.<TLD>/re.jsx?l=<base64url>&h=<signature>).
export const unwrapYandexMail = createQueryUnwrapper({
  brands: 'yandex',
  match: new RegExp(String.raw`^mail\.yandex\.${brandEndingPattern}$`),
  path: '/re.jsx',
  params: ['l'],
  decode: decodeBase64Url,
})
