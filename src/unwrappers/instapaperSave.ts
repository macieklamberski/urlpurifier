import { createQueryUnwrapper } from '../utils/factories.js'

const paths = ['/hello2', '/edit']

// Instapaper save links (instapaper.com/hello2?url=<target> and the signed-in form at /edit?url=).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapInstapaperSave = createQueryUnwrapper({
  hosts: 'instapaper.com',
  path: paths,
  // The `title=` and `description=` beside it are free text, even when they hold only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
