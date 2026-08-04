function setCorsHeaders(output) {
  output = output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function doGet(e) {
  const output = ContentService.createTextOutput(
    JSON.stringify({ ok: true, message: 'Elevate waitlist endpoint is ready.' })
  );
  return setCorsHeaders(output);
}

function doPost(e) {
  try {
    const sheetName = 'Waitlist';
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(sheetName);

    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
    }

    const headers = sheet.getRange(1, 1, 1, 3).getValues()[0];
    const normalizedHeaders = headers.map((header) => String(header).trim().toLowerCase());

    if (!normalizedHeaders.includes('email')) {
      sheet.getRange(1, 1, 1, 3).setValues([['Email', 'Date Joined', 'Status']]);
    }

    let payload = {};
    if (e && e.parameter) {
      payload = e.parameter;
    } else if (e && e.postData && typeof e.postData.contents === 'string') {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (error) {
        const params = new URLSearchParams(e.postData.contents);
        payload = Object.fromEntries(params.entries());
      }
    }

    const email = String(payload.email || '').trim();
    if (!email) {
      return ContentService.createTextOutput(
        JSON.stringify({ error: 'Please enter your email address.' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return ContentService.createTextOutput(
        JSON.stringify({ error: 'Please enter a valid email address.' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const timestamp = new Date().toISOString();
    const status = 'Waiting';
    const lastRow = sheet.getLastRow();
    const nextRow = lastRow + 1;

    sheet.getRange(nextRow, 1, 1, 3).setValues([[email, timestamp, status]]);

    const output = ContentService.createTextOutput(
      JSON.stringify({ message: "You're on the list! We'll notify you when Elevate launches." })
    );
    return setCorsHeaders(output);
  } catch (error) {
    const output = ContentService.createTextOutput(
      JSON.stringify({ error: 'Submission failed. Please try again.' })
    );
    return setCorsHeaders(output);
  }
}
