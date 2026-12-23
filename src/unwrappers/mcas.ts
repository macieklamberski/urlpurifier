import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

// The suffix each cloud's proxy appends to every target host.
const proxySuffixes = ['.mcas.ms', '.mcas-gov.us', '.mcas-gov.ms']

// The target up to the end of its host name: after a scheme's `//`, or from the start without one,
// up to its path, query, fragment or port.
const targetHeadRegex = /^(?:(?:[a-z][a-z\d+.-]*:)?\/\/|(?![a-z][a-z\d+.-]*:))[^/?#:@]+/i

const hosts = ['mcas-proxyweb.mcas.ms', 'mcas-proxyweb.mcas-gov.us', 'mcas-proxyweb.mcas-gov.ms']

const extractTarget = createQueryUnwrapper({
  hosts,
  path: '/certificate-checker',
  params: ['originalUrl'],
})

// Microsoft Defender for Cloud Apps session proxy (mcas-proxyweb.mcas.ms/certificate-checker
// ?originalUrl=<target>, also on mcas-proxyweb.mcas-gov.us and mcas-proxyweb.mcas-gov.ms).
// Opt-in: unwrapping skips the gateway's click-time check of the target. The proxy applies the
// organization's session policy.
export const unwrapMcas = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    const value = extractTarget(url, options)

    if (!value) {
      return
    }

    // The proxy appends its suffix to every target host, which only answers inside the session.
    // The host is read as text, so a target with no scheme keeps it for the repair after.
    return value.replace(targetHeadRegex, (head) => {
      const suffix = proxySuffixes.find((proxySuffix) => head.toLowerCase().endsWith(proxySuffix))

      return suffix ? head.slice(0, -suffix.length) : head
    })
  },
})
