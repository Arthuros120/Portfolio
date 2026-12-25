import { readContent } from '../../modules/content-guard/guard'
import type { DraftContent } from '../../server/utils/letterDraft'
import type { MailContent } from '../../server/utils/mailDocument'

// The content files, as the build gives them to the e-mails (`#mail-content`, modules/mail-content.ts).
export default readContent(process.cwd()).content satisfies MailContent & DraftContent
