import { createQueryUnwrapper } from '../utils/factories.js'

// LiveJournal outbound link redirect (www.livejournal.com/away?to=<target>).
export const unwrapLivejournal = createQueryUnwrapper({
  hosts: 'livejournal.com',
  path: '/away',
  params: ['to'],
})
