import { createQueryUnwrapper } from '../utils/factories.js'

// SoundCloud exit link (exit.sc/?url=<target>).
export const unwrapSoundcloud = createQueryUnwrapper({
  hosts: 'exit.sc',
  path: '/',
  params: ['url'],
})
