import { createQueryUnwrapper } from '../utils/factories.js'

const externalHostRegex =
  /^(?:(?:s-)?external[.-][a-z\d.-]+\.fbcdn\.net|fbexternal-a\.akamaihd\.net)$/
const newerHostRegex = /^external(?:-[a-z\d-]+\.xx|\.[a-z\d-]+\.fna)\.fbcdn\.net$/

// Facebook's copies of images from other sites, in three shapes:
// - link preview (external-<pop>.xx.fbcdn.net/safe_image.php?url=<source>, also on
//   external.<isp>.fna., external.ak., s-external.ak.fbcdn.net, fbexternal-a.akamaihd.net and
//   facebook.com).
// - newer link preview (external-<pop>.xx.fbcdn.net/emg1/v/t13/<id>?url=<source>, also on
//   external.<isp>.fna.fbcdn.net).
// - app image ({platform,s-platform}.ak.fbcdn.net/www/app_full_proxy.php?src=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapFacebookImage = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    {
      subdomains: ['fbcdn.net', 'akamaihd.net'],
      match: externalHostRegex,
      path: '/safe_image.php',
      params: 'url',
    },
    { hosts: 'facebook.com', path: '/safe_image.php', params: 'url' },
    {
      subdomains: 'fbcdn.net',
      match: newerHostRegex,
      path: /^\/emg1\/v\/t13\/\d+$/i,
      params: 'url',
    },
    {
      hosts: ['platform.ak.fbcdn.net', 's-platform.ak.fbcdn.net'],
      path: '/www/app_full_proxy.php',
      params: 'src',
    },
  ],
})
