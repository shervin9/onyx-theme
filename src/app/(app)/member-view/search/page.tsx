import { asMember } from '@/lib/memberView'

import Page, { generateMetadata as metadata } from '../../search/page'

export const generateMetadata = asMember(metadata)
export default asMember(Page)
