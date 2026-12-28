import { decodeBase64 } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// ListingsToLeads view counter in front of a real estate agent's page
// (listingstoleads.com/adviewscounterspw.php?Lid=<listing>&l=<base64 target>), also on
// /adviewscounter.php.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapListingsToLeads = createQueryUnwrapper({
  hosts: 'listingstoleads.com',
  path: ['/adviewscounter.php', '/adviewscounterspw.php'],
  params: 'l',
  decode: decodeBase64,
})
