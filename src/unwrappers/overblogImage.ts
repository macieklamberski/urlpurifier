import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readQueryTarget } from '../utils/targets.js'

const pathRegex = /^\/\d+x\d+(?:-[a-z]+)?\.[a-z]+$/i

// Over-blog image resizer (resize.over-blog.com/<size>-<mode>.<extension>?<source>), whose whole
// query is the source.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapOverblogImage = createUnwrapper({
  hosts: 'resize.over-blog.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    const source = readQueryTarget(url)

    if (!isHttpTarget(source, options)) {
      return
    }

    return source
  },
})
