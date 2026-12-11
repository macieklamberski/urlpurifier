import { createQueryUnwrapper } from '../utils/factories.js'

// DuckDuckGo search-result redirect (duckduckgo.com/l/?uddg=<target>).
export const unwrapDuckduckgo = createQueryUnwrapper({
  hosts: ['duckduckgo.com', 'r.duckduckgo.com'],
  path: '/l/',
  params: ['uddg'],
})
