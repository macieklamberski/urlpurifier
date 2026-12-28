import { createQueryUnwrapper } from '../utils/factories.js'

// Microsoft Download Center click redirect (www.microsoft.com/downloads/info.aspx?u=<target>). It
// now sends every link to the center's 404 page.
export const unwrapMicrosoftDownloads = createQueryUnwrapper({
  hosts: 'www.microsoft.com',
  path: '/downloads/info.aspx',
  params: 'u',
})
