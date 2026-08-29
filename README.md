# InterviewAI Zero-Cost — Fixed Authentication

This package fixes the sign-in/create-account flow visible in the supplied screenshot.

### Fixed
- Create account tab works.
- Account creation validates fields and saves a browser-only account.
- Password is stored as a SHA-256 hash, not plain text.
- Sign in opens `app.html` after successful authentication.
- `app.html` redirects to `auth.html` when no session exists.
- Avatar signs out.
- Removed Firebase and the non-functional Google OAuth button.

### Important
This is browser-only authentication. It is suitable for a zero-cost prototype/personal practice site, but it is NOT production-grade authentication because there is no trusted server. Do not store sensitive information.

### Local run
`python -m http.server 8000`
Then open `http://localhost:8000`.

### Vercel
Deploy ALL files in this folder together. Do not deploy only `auth.html`. Required files: `index.html`, `auth.html`, `app.html`, `styles.css`, `auth.js`, `app.js`, `landing.js`.
