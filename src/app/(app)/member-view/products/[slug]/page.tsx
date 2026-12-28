import { asMember } from '@/lib/memberView'

import Page, { generateMetadata as metadata } from '../../../products/[slug]/page'

export const generateMetadata = asMember(metadata)
export default asMember(Page)
