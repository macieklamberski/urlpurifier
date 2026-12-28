import { createQueryUnwrapper } from '../utils/factories.js'

const domains = 'about.com'

// About.com outbound link page from its topic guides (<topic>.about.com/gi/dynamic/offsite.htm?
// zu=<target>, also ?site=<target>, a frame over the target) and its leaving page
// (<topic>.about.com/gi/o.htm?zu=<target>), which links on to the target.
// About.com is closed, and its topic hosts have no address.
export const unwrapAboutCom = createQueryUnwrapper({
  shapes: [
    { domains, path: '/gi/dynamic/offsite.htm', params: ['zu', 'site'] },
    { domains, path: '/gi/o.htm', params: 'zu' },
  ],
})
