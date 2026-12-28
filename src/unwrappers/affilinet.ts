import { createQueryUnwrapper } from '../utils/factories.js'

// affilinet clicks (partners.webmasterplan.com/click.asp?diurl=<target>), on its French host too.
// The network merged into Awin and shut down, and the domain now opens another site.
export const unwrapAffilinet = createQueryUnwrapper({
  hosts: ['clic.reussissonsensemble.fr', 'partners.webmasterplan.com'],
  path: ['/click.asp', '/click.aspx'],
  params: 'diurl',
})
