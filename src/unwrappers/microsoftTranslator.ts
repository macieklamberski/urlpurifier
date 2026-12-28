import { createQueryUnwrapper } from '../utils/factories.js'

// Microsoft Translator page viewer (www.microsofttranslator.com/bv.aspx?a=<target>), also on ssl.
// The service is closed, and its page answers 400.
export const unwrapMicrosoftTranslator = createQueryUnwrapper({
  domains: 'microsofttranslator.com',
  path: '/bv.aspx',
  params: 'a',
})
