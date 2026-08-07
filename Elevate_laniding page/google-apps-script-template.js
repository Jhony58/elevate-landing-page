function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Waitlist');
  const data = JSON.parse(e.postData.getDataAsString());
  const timestamp = data.timestamp || new Date().toISOString();
  const status = data.status || 'Waiting';
  const email = (data.email || '').trim();

  if (!email) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Email required' })).setMimeType(ContentService.MimeType.JSON);
  }

  sheet.appendRow([email, status, timestamp]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
