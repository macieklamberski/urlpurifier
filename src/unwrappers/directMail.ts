import { createQueryUnwrapper } from '../utils/factories.js'

const paths = ['/click', '/e3ds/mail_link.php']

// Direct Mail email click tracker (<account>.dmanalytics2.com/click?u=<target>, also
// dmanalytics1.com, and /e3ds/mail_link.php?u=<target> on those and ethreemail.com).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapDirectMail = createQueryUnwrapper({
  shapes: [
    // Every subdomain of the two analytics domains runs the redirect, one per sender account.
    { domains: ['dmanalytics1.com', 'dmanalytics2.com'], path: paths, params: 'u' },
    { hosts: 'ethreemail.com', path: paths, params: 'u' },
  ],
})
