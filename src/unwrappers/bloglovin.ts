import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// Bloglovin reading frame around a post (www.bloglovin.com/frame?link=<base64url target>&blog=<id>).
export const unwrapBloglovin = createQueryUnwrapper({
  hosts: 'www.bloglovin.com',
  path: '/frame',
  params: 'link',
  decode: decodeBase64Url,
})
