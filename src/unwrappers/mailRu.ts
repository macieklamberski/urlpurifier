import { createQueryUnwrapper } from '../utils/factories.js'

// Mail.ru webmail link checker (checklink.mail.ru/proxy?es=<sig>&egid=<sig>&url=<target>) and
// click redirect (click.mail.ru/redir?u=<target>&s=<sig>, also click.my.mail.ru).
export const unwrapMailRu = createQueryUnwrapper({
  shapes: [
    { hosts: 'checklink.mail.ru', path: '/proxy', params: 'url' },
    { hosts: ['click.mail.ru', 'click.my.mail.ru'], path: '/redir', params: 'u' },
  ],
})
