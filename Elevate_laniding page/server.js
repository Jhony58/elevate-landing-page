const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 3000;
const rootDir = __dirname;
const waitlistPath = path.join(rootDir, 'waitlist.csv');
const googleScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbwy0Z5E9CbQ0B5PKbLfSs4W9UbaKiT8S8Yo8uttf_8ZmbYOdoGP29NKwbIk2-N1-odm/exec';
const defaultStatus = process.env.WAITLIST_STATUS || 'Waiting';
const csvHeader = 'email,status,timestamp\n';

function ensureWaitlistFile() {
  if (!fs.existsSync(waitlistPath)) {
    fs.writeFileSync(waitlistPath, csvHeader, 'utf8');
    return;
  }

  const content = fs.readFileSync(waitlistPath, 'utf8').trim();
  if (!content) {
    fs.writeFileSync(waitlistPath, csvHeader, 'utf8');
    return;
  }

  const lines = content.split(/\r?\n/).filter(Boolean);
  if (lines[0] && lines[0].startsWith('email,status,timestamp')) {
    return;
  }

  const migratedLines = ['email,status,timestamp'];
  lines.forEach((line) => {
    const parts = line.split(',');
    if (!parts[0]) {
      return;
    }
    const email = parts[0].trim();
    const timestamp = parts[1] || new Date().toISOString();
    migratedLines.push(`${email},Waiting,${timestamp}`);
  });

  fs.writeFileSync(waitlistPath, `${migratedLines.join('\n')}\n`, 'utf8');
}

ensureWaitlistFile();

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function appendWaitlistEntry(email, status, timestamp) {
  const sanitizedEmail = String(email).replace(/,/g, '');
  const line = `${sanitizedEmail},${status},${timestamp}\n`;
  fs.appendFileSync(waitlistPath, line, 'utf8');
}

async function syncToGoogleSheets(email, status, timestamp) {
  if (!googleScriptUrl) {
    return { success: false, reason: 'missing-config' };
  }

  try {
    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, status, timestamp }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Google Sheets request failed');
    }

    return { success: true };
  } catch (error) {
    console.error('Google Sheets sync failed:', error.message);
    return { success: false, reason: error.message };
  }
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(rootDir, safePath));

  if (!filePath.startsWith(rootDir)) {
    sendJson(res, 403, { message: 'Forbidden' });
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      if (error.code === 'ENOENT') {
        sendJson(res, 404, { message: 'Not found' });
      } else {
        sendJson(res, 500, { message: 'Server error' });
      }
      return;
    }

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    res.end();
    return;
  }

  if (req.method === 'POST' && pathname === '/api/waitlist') {
    try {
      const body = await readBody(req);
      let payload = {};

      if (body) {
        try {
          payload = JSON.parse(body);
        } catch (error) {
          const params = new URLSearchParams(body);
          payload = Object.fromEntries(params.entries());
        }
      }

      const email = (payload.email || '').trim();

      if (!email) {
        sendJson(res, 400, { message: 'Please enter your email address.' });
        return;
      }

      if (!validateEmail(email)) {
        sendJson(res, 400, { message: 'Please enter a valid email address.' });
        return;
      }

      const timestamp = new Date().toISOString();
      const status = defaultStatus;
      appendWaitlistEntry(email, status, timestamp);
      const googleResult = await syncToGoogleSheets(email, status, timestamp);

      sendJson(res, 200, {
        message: "You're on the list! We'll notify you when Elevate launches.",
        savedToGoogleSheets: googleResult.success,
      });
    } catch (error) {
      sendJson(res, 500, { message: 'Sorry, we could not save your email. Please try again.' });
    }
    return;
  }

  serveStatic(req, res, pathname);
});

server.listen(port, () => {
  console.log(`Elevate waitlist server running at http://127.0.0.1:${port}`);
});
