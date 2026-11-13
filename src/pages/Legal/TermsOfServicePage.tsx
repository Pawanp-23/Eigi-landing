import { TERMS_OF_SERVICE } from '../../content/legal/index.ts'
import { LegalPage } from './LegalPage.tsx'

export function TermsOfServicePage() {
  return <LegalPage doc={TERMS_OF_SERVICE} crumb="Terms of service" id="terms-of-service" />
}
