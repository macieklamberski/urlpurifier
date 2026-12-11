import { createQueryUnwrapper } from '../utils/factories.js'

// Dropbox outbound link redirect (www.dropbox.com/referrer_cleansing_redirect?url=<target>) and
// the Paper external link (www.dropbox.com/paper/ep/redirect/external-link?url=<target>, also
// paper.dropbox.com/ep/redirect/external-link).
export const unwrapDropbox = createQueryUnwrapper({
  shapes: [
    { hosts: 'dropbox.com', path: '/referrer_cleansing_redirect', params: 'url' },
    { hosts: 'dropbox.com', path: '/paper/ep/redirect/external-link', params: 'url' },
    { hosts: 'paper.dropbox.com', path: '/ep/redirect/external-link', params: 'url' },
  ],
})
