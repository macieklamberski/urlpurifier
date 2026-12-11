import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readQueryTail } from '../utils/targets.js'

const carrierRegex = /[?&]cm_destination=/i

// ContactMonkey internal email click tracker
// (contactmonkey.com/api/v1/tracker?cm_session=<id>&cm_type=link&cm_link=<id>&cm_destination=<target>,
// also tk.cmnky.co).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapContactMonkey = createUnwrapper({
  hosts: ['contactmonkey.com', 'tk.cmnky.co'],
  unwrap: (url) => {
    if (!isAnyOf(url.pathname, '/api/v1/tracker')) {
      return
    }

    return readQueryTail(url, carrierRegex)
  },
})
