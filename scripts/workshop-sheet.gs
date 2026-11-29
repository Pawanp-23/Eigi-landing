/**
 * Eigi AI Workshop registrations -> Google Sheet.
 *
 * Set up once (about two minutes):
 *  1. Make a Google Sheet (for example "Eigi AI Workshop registrations") with the team's Google account.
 *  2. In the sheet: Extensions > Apps Script. Replace the editor's contents with this file and save.
 *  3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy, allow access.
 *  4. Copy the web app URL (it ends in /exec) and put it in public/workshop/index.html as SHEET_URL.
 *
 * Every registration becomes one row. The first registration writes the header row. Nothing else is read or
 * returned: the page only sends, and the script only appends.
 */
const COLUMNS = ['Received', 'Name', 'Email', 'Phone (WhatsApp)', 'College', 'Branch or field', 'Year', 'What they would build first', 'Link', 'Committed to 3 months', 'Page']

function doPost(e) {
  const p = (e && e.parameter) || {}
  // a field no person can see: anything that fills it is a bot
  if (p.website) return ContentService.createTextOutput('ok')
  const clip = (v, n) => String(v || '').trim().slice(0, n)
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    if (sheet.getLastRow() === 0) { sheet.appendRow(COLUMNS); sheet.setFrozenRows(1) }
    sheet.appendRow([
      new Date(), clip(p.name, 120), clip(p.email, 160), clip(p.phone, 40), clip(p.college, 160), clip(p.branch, 120),
      clip(p.year, 40), clip(p.idea, 1000), clip(p.link, 300), p.commit === 'on' ? 'Yes' : 'No', clip(p.page, 200),
    ].map(v => (typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v)))   // never let a cell run as a formula
  } finally {
    lock.releaseLock()
  }
  return ContentService.createTextOutput('ok')
}
