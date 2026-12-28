import { createQueryUnwrapper } from '../utils/factories.js'

// Blogmura link to a member's blog (link.blogmura.com/out/?ch=<blog>&item=<post>&url=<target>).
// Opt-in: unwrapping removes the visit from the blog's score in Blogmura's ranking.
export const unwrapBlogmura = createQueryUnwrapper({
  hosts: 'link.blogmura.com',
  path: ['/out/', '/out'],
  params: 'url',
})
