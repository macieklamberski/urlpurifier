import { createQueryUnwrapper } from '../utils/factories.js'

const goPathRegex = /^\/pages\/go\/?$/i

// 4PDA forum outbound link redirect (4pda.ru/pages/go/?u=<target>, also 4pda.to/pages/go?u=).
export const unwrap4pda = createQueryUnwrapper({
  hosts: ['4pda.ru', '4pda.to'],
  path: goPathRegex,
  params: ['u'],
})
