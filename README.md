# Coast app shell

Home-screen shell for the Coast daily check-in (enFORMED Builds, Coast at Lake Shore East).
Served by GitHub Pages at https://app.enformedbuilds.com.

- `index.html` – crews (frames the public Apps Script web app)
- `team.html` – enFORMED's own devices (frames the enformedbuilds.com Workspace link)
- `shell.js` / `shell.css` – full-screen frame plus the "Add to home screen" banner (EN/ES/PL)
- `sw.js`, `*.webmanifest`, `icons/` – what makes it installable

No data passes through this site: the app inside the frame talks to Google directly.
