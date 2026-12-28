import { createQueryUnwrapper } from '../utils/factories.js'

// Pikabu outbound link (pikabu.ru/story/<slug>_<id>?u=<target>&t=<link text>&h=<signature>), which
// every external link in a story becomes. An ad link keeps its `erid` marker in the target.
export const unwrapPikabu = createQueryUnwrapper({
  hosts: 'pikabu.ru',
  path: /^\/story\/[^/]+\/?$/i,
  params: 'u',
})
