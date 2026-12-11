import { createQueryUnwrapper } from '../utils/factories.js'

// IRS leaving-site page (apps.irs.gov/app/scripts/exit.jsp?dest=<target>), also on www.irs.gov.
// The page names the target and links on to it.
export const unwrapIrs = createQueryUnwrapper({
  hosts: ['apps.irs.gov', 'irs.gov'],
  path: '/app/scripts/exit.jsp',
  params: ['dest'],
})
