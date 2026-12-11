import { createQueryUnwrapper } from '../utils/factories.js'

const paths = ['/save', '/edit', '/edit.php']

// Pocket save links (getpocket.com/save?url=<page>, /edit?url= and /edit.php?url=).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapPocketSave = createQueryUnwrapper({
  hosts: 'getpocket.com',
  path: paths,
  // The `title=` beside it is free text, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
