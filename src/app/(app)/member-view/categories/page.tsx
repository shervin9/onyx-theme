import { asMember } from '@/lib/memberView'

import Page, { generateMetadata } from '../../categories/[[...rest]]/page'

export { generateMetadata }
export default asMember(Page)
