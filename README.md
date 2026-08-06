# banjo-site.github.io

GitHub Pages site that hosts the Apple App Site Association (AASA) file for
Banjo's iOS Universal Links. Lives at `https://banjo-site.github.io/`.

- `.well-known/apple-app-site-association` — AASA file Apple's CDN fetches
  to verify that the Banjo iOS app may claim this domain for Universal
  Links. Lists prod (`com.banjosite.banjo`) and dev (`com.banjosite.banjodev`)
  bundle IDs under Apple Team ID `27J57M3M6N`.
- `.nojekyll` — disables Jekyll preprocessing so the `.well-known/`
  folder (which starts with a dot) is actually served.

Pairs with banjo-app's `ios.associatedDomains: ["applinks:banjo-site.github.io"]`.

## Invite links

Personal invite URLs use `https://banjo-site.github.io/invite/:code`, the same
Universal Link host already used by Banjo's weekly SMS feature.

- Installed iOS/Android apps claim the HTTPS URL and route `/invite/:code` in
  Expo Router.
- GitHub Pages sends unknown nested paths through `404.html`, which validates
  the code shape and redirects browsers to the responsive `/invite/` landing
  page without exposing account data.
- Mobile browsers continue to the correct App Store or Google Play listing.
- Desktop and embedded browsers show explicit app/store actions.

Android App Links additionally require
`.well-known/assetlinks.json` containing the production and preview signing
certificate SHA-256 fingerprints. Do not publish placeholder fingerprints.
