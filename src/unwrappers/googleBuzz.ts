import { createQueryUnwrapper } from '../utils/factories.js'

// Google Buzz share (www.google.com/buzz/post?url=<target>, never imageurl= or message=).
// The service is closed, and its links answer 404.
export const unwrapGoogleBuzz = createQueryUnwrapper({
  hosts: 'google.com',
  path: '/buzz/post',
  params: ['url'],
  ignoreLinkFragment: true,
})
