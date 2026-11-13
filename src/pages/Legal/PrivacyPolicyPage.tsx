import { PRIVACY_POLICY } from '../../content/legal/index.ts'
import { LegalPage } from './LegalPage.tsx'

export function PrivacyPolicyPage() {
  return <LegalPage doc={PRIVACY_POLICY} crumb="Privacy policy" id="privacy-policy" />
}
