# Google Apps Script setup for Elevate waitlist

## 1. Create or open the Google Sheet
- Create a Google Sheet named: Elevate Waitlist
- Add a tab named: Waitlist

## 2. Open Apps Script
- In Google Sheets, open Extensions > Apps Script
- Delete any default code and paste the contents of google-apps-script.js

## 3. Save and deploy
- Click Save
- Click Deploy > New deployment
- Choose Web app
- Set Execute as: Me
- Set Who has access: Anyone
- Click Deploy

## 4. Copy the web app URL
- Google will generate a URL ending in /exec
- Copy that URL
- Use it in the landing page form by replacing the current Apps Script URL in script.js

## 5. Test the deployment
- Open the /exec URL in your browser
- You should see a response or a blank page depending on the deployment
- A real signup test should write a new row to your Google Sheet
