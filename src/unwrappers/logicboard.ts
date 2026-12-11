import { createQueryUnwrapper } from '../utils/factories.js'

// A forum root prefix, such as /forum/ or /ru/forum/.
const pathRegex = /^(?:\/[^/]+){0,2}\/away\.php$/i

// LogicBoard forum external link page (<forum host>/away.php?s=<target>). Each forum runs on its
// own host, so the exact path and an http `s` are the guard, not the host.
export const unwrapLogicboard = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'away.php',
  path: pathRegex,
  params: 's',
  requireHttp: true,
})
