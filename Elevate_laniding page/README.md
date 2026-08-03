# Elevate landing page

A polished, responsive landing page for the Elevate fitness app built with static HTML, CSS, and JavaScript.

## Files
- index.html – page structure and content
- styles.css – visual design and responsive layout
- script.js – reveal-on-scroll animation
- robots.txt and sitemap.xml – SEO basics

## Preview locally
Open the folder in a browser or run:

```bash
python -m http.server 8000
```

Then visit http://127.0.0.1:8000

## Deploy to Cloudflare Pages
1. Sign in to Cloudflare and open Pages.
2. Create a new project and connect your GitHub repository or upload the folder.
3. Set the project root to this folder.
4. Leave the build command blank and the output directory as the root folder.
5. Deploy.

## Custom domain
After deployment, add a custom domain in Cloudflare Pages. SSL is issued automatically.

## Google Sheets integration
To send new signups directly into a Google Sheet:

1. Create a new Google Sheet and name the first tab "Waitlist".
2. In Google Apps Script, create a new project and paste the contents of [google-apps-script-template.js](google-apps-script-template.js).
3. Deploy it as a Web App with "Anyone" access.
4. Copy the web app URL and start the server with:

```bash
GOOGLE_APPS_SCRIPT_URL="https://script.google.com/macros/s/your-script-id/exec" node server.js
```

The backend now stores each signup in the local CSV file and also sends the email, status, and timestamp to your Google Sheet. The default status is "Waiting", which makes it easy to later notify all users when Elevate launches.

## Optional hardening
- Enable Cloudflare CDN and WAF for performance and protection.
- Turn on automatic HTTPS rewrites.
- Set security rules for bot traffic and rate limiting.
