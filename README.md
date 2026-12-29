# Pulse ORM website

Website for [Pulse ORM](https://pulseorm.com/), hosted on GitHub Pages.

- `index.html`: main page content and styles
- `privacy.html`, `terms.html`: Privacy Policy and Terms of Service
- `assets/site.js`: screenshots, dashboard tabs and the sign-up pop-up
- `assets/`: logo, icon and application screenshots

There is no build step. Open `index.html` in a browser to preview, and push to `main` to update the live site.

Names, posts, totals and report figures in the screenshots are samples.

## Sign-up form

The pop-up has no server behind it yet. Submit opens an email to info@pulseorm.com with the visitor's details filled in. See the comments in `assets/site.js` for where to connect a form service or API.
