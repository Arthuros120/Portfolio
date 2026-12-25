import { readContent } from '../../modules/content-guard/guard'
import type { LetterContent } from '../../server/utils/letterContent'
import type { MailContent } from '../../server/utils/mailDocument'

// The content files, as the build gives them to the e-mails (`#mail-content`, modules/mail-content.ts).
export default readContent(process.cwd()).content satisfies MailContent & LetterContent
