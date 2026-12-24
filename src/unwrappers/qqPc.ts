import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'c.pc.qq.com'

// QQ desktop outbound link page (c.pc.qq.com/middlem.html?pfurl=<target>, also middleb.html and
// middlect.html, and pc.html, ios.html and android.html with ?url=<target>).
export const unwrapQqPc = createQueryUnwrapper({
  shapes: [
    { hosts, path: ['/middlem.html', '/middleb.html', '/middlect.html'], params: 'pfurl' },
    { hosts, path: ['/pc.html', '/ios.html', '/android.html'], params: 'url' },
  ],
})
