import { createQueryUnwrapper } from '../utils/factories.js'

// OSChina outbound link redirect (www.oschina.net/action/GoToLink?url=<target>), the target
// percent-encoded once or raw. The host answers 404 now, so the link works only once unwrapped.
export const unwrapOschina = createQueryUnwrapper({
  hosts: 'www.oschina.net',
  path: '/action/GoToLink',
  params: ['url'],
})
