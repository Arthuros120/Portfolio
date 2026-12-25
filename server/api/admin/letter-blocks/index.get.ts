import { listLetterBlocks } from '../../../repositories/letterBlocks'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The base paragraphs of the letters (Spec 26, “Starting points”).
export default defineAdminHandler({}, () => listLetterBlocks())
