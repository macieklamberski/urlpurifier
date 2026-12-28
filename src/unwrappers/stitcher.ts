import { createQueryUnwrapper } from '../utils/factories.js'

// Stitcher podcast app link (listen.stitcher.com/yvap/?af_web_dp=<target>), an AppsFlyer OneLink
// whose `af_dp` opens the app. Stitcher closed in 2023, and the host no longer answers.
export const unwrapStitcher = createQueryUnwrapper({
  hosts: 'listen.stitcher.com',
  path: '/yvap/',
  params: 'af_web_dp',
})
