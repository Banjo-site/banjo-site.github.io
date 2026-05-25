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
