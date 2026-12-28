import { asMember } from '@/lib/memberView'

import Page, { generateMetadata as metadata } from '../../../category/[slug]/page'

export const generateMetadata = asMember(metadata)
export default asMember(Page)
