import { createQueryUnwrapper } from '../utils/factories.js'

const safelinksHostRegex =
  /(?:\.safelinks\.protection\.outlook\.com|^usg\d{2}\.safelinks\.protection\.office365\.us)$/

// Outlook SafeLinks (<tenant>.safelinks.protection.outlook.com/?url=<target>, also
// /ap/<kind>-<id>/ for Teams and OneDrive links), the US Government GCC High and DoD clouds on
// usg<nn>.safelinks.protection.office365.us, and Outlook on the web's own Safe Links page, which
// needs a signed-in mailbox (outlook.office.com/mail/safelink.html?url=<target>&corid=<id>).
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapOutlookSafelinks = createQueryUnwrapper({
  shapes: [
    {
      subdomains: ['safelinks.protection.outlook.com', 'safelinks.protection.office365.us'],
      match: safelinksHostRegex,
      path: /^\/(?:ap\/[a-z]+-[0-9a-f]+\/)?$/i,
      params: 'url',
    },
    { hosts: 'outlook.office.com', path: '/mail/safelink.html', params: 'url' },
  ],
})
