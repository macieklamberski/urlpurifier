import { createQueryUnwrapper } from '../utils/factories.js'

const paths = ['/blog_this.pyra', '/blog-this.g']

// Blogger BlogThis form (blogger.com/blog_this.pyra?u=<target> and /blog-this.g?u=, on www., bare,
// www2. and draft.blogger.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapBloggerBlogThis = createQueryUnwrapper({
  hosts: ['blogger.com', 'www2.blogger.com', 'draft.blogger.com'],
  path: paths,
  // The `t=` beside it is the quoted text and `n=` the title, free text even when it holds a url.
  params: ['u'],
  ignoreLinkFragment: true,
})
