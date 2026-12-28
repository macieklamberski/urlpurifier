import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = [
  'deref-1und1.de',
  'deref-1und1-02.de',
  'deref-gmx.co.uk',
  'deref-gmx.com',
  'deref-gmx.fr',
  'deref-gmx.net',
  'deref-mail.com',
  'deref-mail-02.com',
  'deref-web.de',
  'deref-web-02.de',
]

const mailDomains = ['gmx.net', 'gmx.com', 'gmx.es', 'web.de', 'mail.com']

// The suffix names a data center, such as `-bs` or `-bap`.
const clientHostRegex = /^(?:www\.)?3c(?:-[a-z]+)?\.(?:gmx\.(?:net|com|es)|web\.de|mail\.com)$/
const mailerHostRegex =
  /^(?:www\.)?(?:light|mobile)mailer(?:-[a-z]+)?\.(?:gmx\.(?:net|com|es)|web\.de|mail\.com)$/

// The optional segment is a session token, such as `12XJ9x8ZdSA`.
const pathRegex = /^\/mail\/client\/(?:[\w-]+\/)?dereferrer\/$/i
const mobilePathRegex = /^\/mail\/mobile\/[\w-]+\/deref\/$/i
const mailerPathRegex = /^\/[\w-]+\/deref\/$/i

// GMX, WEB.DE, mail.com and 1&1 webmail dereferrer (deref-gmx.net/mail/client/[<token>/]
// dereferrer/?redirectUrl=<target>, slashless on the 3c client hosts, on GMX's mobile webmail
// deref-gmx.net/mail/mobile/<token>/deref/?redirectUrl=<target>, and
// lightmailer.mail.com/<token>/deref/?redirectUrl=<target>, also on mobilemailer), the older GMX
// dereferrer (service.gmx.net/de/cgi/derefer?TYPE=3&DEST=<target>), the leaving page on mail.com
// and GMX (service.mail.com/dereferrer/?target=<target>, also on [www.]gmx.com and [www.]gmx.es),
// the United Internet leaving page ([www.]ui-deref.de/r/?to=<target>) and the old WEB.DE FreeMail
// jump (freemailng<n>.web.de/jump.htm?goto=<target>).
export const unwrapDerefMail = createQueryUnwrapper({
  shapes: [
    { hosts, path: pathRegex, params: 'redirectUrl' },
    { hosts: 'deref-gmx.net', path: mobilePathRegex, params: 'redirectUrl' },
    {
      subdomains: mailDomains,
      match: clientHostRegex,
      path: '/mail/client/dereferrer',
      params: 'redirectUrl',
    },
    {
      subdomains: mailDomains,
      match: mailerHostRegex,
      path: mailerPathRegex,
      params: 'redirectUrl',
    },
    { hosts: 'service.gmx.net', path: '/de/cgi/derefer', params: 'DEST' },
    { hosts: ['service.mail.com', 'gmx.com', 'gmx.es'], path: '/dereferrer/', params: 'target' },
    { hosts: 'ui-deref.de', path: '/r/', params: 'to' },
    { subdomains: 'web.de', match: /^freemailng\d+\.web\.de$/, path: '/jump.htm', params: 'goto' },
  ],
})
