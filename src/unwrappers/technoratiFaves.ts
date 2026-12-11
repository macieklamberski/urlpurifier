import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/faves(?:\/[^/]*)?$/i

// Technorati add-to-faves button (technorati.com/faves?add=<page>, /faves/ and /faves/<user>, with
// or without sub=addfavbtn, on bare and www.technorati.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapTechnoratiFaves = createQueryUnwrapper({
  hosts: 'technorati.com',
  path: pathRegex,
  params: ['add'],
  ignoreLinkFragment: true,
})
