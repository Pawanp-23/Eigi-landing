import { DATA_DELETION } from '../../content/legal/index.ts'
import { LegalPage } from './LegalPage.tsx'

export function DataDeletionPage() {
  return <LegalPage doc={DATA_DELETION} crumb="Data deletion" id="data-deletion" />
}
