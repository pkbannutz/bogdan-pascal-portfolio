# Bogdan Pascal | Parkour & Stunts

Personal portfolio website for Bogdan Pascal. Inspired by the clean, monochrome editorial direction of the separately maintained Chima Akenzua portfolio.

## Preview

This is a standalone static site. Open `index.html` in a browser. **Deployment is through GitHub Actions:** merging changes to `main` runs `.github/workflows/deploy-pages.yml`, which builds and publishes the public site to GitHub Pages. Do not switch Pages back to branch-based deployment without reviewing the workflow.

**Setup history:** [18 Nov 2026 website operations log](seo-audit/website-operations/2026-11-18-SEO-ANALYTICS-INDEXING-SETUP-LOG.md) records Search Console, sitemap/indexing, GA4, OpenSEO, Microsoft Clarity, consent, privacy and completed GitHub PRs. This Markdown log is not published on the website, but is readable in the public repository.

## Features

- Responsive mobile/desktop layouts
- Light default on desktop, dark default on mobile, manual preference persists
- Your official BP logos, light/dark branding and four original professional photographs
- Searchable, category-filtered credits
- Scrolling selected brand/production wordmarks
- Movement skills and booking section
- Direct IMDb and social links
- No build tools or dependencies required
- Honors reduced-motion accessibility preferences

## Source notes

The career facts and credits are adapted from the user's 10-page Canva portfolio and IMDb profile. Some dates in the Canva PDF are historical, so dates are omitted where unverified. Brand wordmarks are **typographic treatments**, not official logo assets. The moving list represents brands/productions associated with the portfolio, not necessarily direct contracts with every named entity.

The hero photograph, portrait, Ninja Warrior image and Romania's Got Talent group image are the original user-supplied photos, permanently stored in `assets/` (not hotlinked to temporary media URLs). The showreel section links to YouTube until a direct, reliable video source can be added. No stock footage has been substituted.

## Parkour coordination panel

The main parkour and stunt website has a compact `#coordination` panel **inside the home hero, in place of the former wide "IN MOTION / THE ART OF FREERUNNING" photo**. This is deliberately integrated into the existing site's visual rhythm, not a separate large section. It is reachable through both the hero button and the COORDINATION navigation item.

Preserve its at-a-glance layout: a short intro and email booking CTA, six concise service summaries in a three-column desktop / two-column mobile grid, and a single process line. Keep it quick to scan and avoid making it taller without a clear reason. Do not rebuild a standalone multi-screen coordinator landing page unless the owner explicitly asks.

Avoid repeating the Big Moments, credits, awards, biography, career statistics or portfolio photographs. Focus on the distinctive service: script breakdown and movement direction, specialist casting through an international network, location recceing and feasibility with appointed stunt/safety teams, performer coaching, and camera-led action design. Keep the information precise and producer-facing, never bloated. Bogdan's primary professional identity is **PARKOUR COORDINATOR · STUNT PERFORMER · MOVEMENT DIRECTOR**. Use that title consistently in the hero and appropriate metadata, About and booking copy. He explicitly identifies movement direction as his discipline. Maintain the distinction between verified *performer* credits and coordination services offered for future productions. Do not invent past coordination credits, named productions or safety certifications.

Do not modify anything under `filmmaker/` or `assets/filmmaker/` unless explicitly instructed. Keep following the no-em-dash and positive, factual copy rules below.

## Editorial rules (must follow for all future site edits)

- **Never use em dashes in website text.** Unicode `U+2014` is forbidden in headings, paragraphs, credits, metadata, image alt text, buttons, placeholder labels, and JavaScript-generated text. Use a period, comma, colon, slash, or parentheses instead. Do not use it as a placeholder for unknown dates; leave unknown years blank. The GitHub Pages workflow checks this automatically.
- **Put Bogdan's movement work first.** For each film, documentary, music video, commercial, and live performance, highlight his specific, factual parkour, freerunning, stunt, acrobatic, dance, or other movement involvement. Avoid generic descriptions such as "featured story" when the role can be described accurately. In particular, `13 Shades of Romanian` features his personal parkour beginnings and movement journey as one of the 13 primary documentary stories.
- **Keep the public-facing tone positive and achievement-focused.** Describe the interesting movement work, teamwork, performances, recognition and growth in an affirmative, professional way. Do not insert negative opinions, criticism of productions or people, or defensive disclaimers into website copy. Keep claims accurate and source-supported; never imply individual awards or specific scenes without evidence. Credit OK WorldWide as Bogdan's team for Britain's Got Talent, Romania's Got Talent and Tú Sí Que Vales.
- **Keep awards accurately attributed.** A production's wins or nominations are not necessarily individual awards for Bogdan. Preserve his explicitly credited SAG stunt-ensemble nomination separately.

## Equipment gallery maintenance (future updates)

For every new equipment item or image replacement, follow [the equipment gallery maintenance and visual standards](filmmaker/equipment/README.md). The guide covers transparent cutouts, equal four-card desktop grids, responsive alignment, caption baselines, quantities, both themes, card counts, and visual checks of the deployed page. Keep the shared sizing logic intact rather than adding individual image-size overrides.

## Editing

- Main site and data: `index.html`
- Filmography: `const credits = [...] ` near the end of the HTML
- Brand wordmarks: `const logos = [...] `
- Skill list: `const skills = [...] `
- Contact email: `hello@bogdanpascal.com`

## Contact

hello@bogdanpascal.com


## Unlisted page development

Build new pages in this GitHub repository and deploy drafts to their final direct URLs on bogdanpascal.com. Keep drafts out of navigation, menus, page lists and sitemaps on the existing published site. Draft service pages may link to each other for review. Keep draft HTML marked noindex, nofollow. Add public navigation links only when Bogdan confirms that the page is finished and ready to show.

The current draft entry points are /filmmaker/services/ and /filmmaker/equipment/. Keep all page source and required assets committed to GitHub. Local preview servers are optional conveniences.

The client offer page lives at /filmmaker/packages/ (source: filmmaker/packages/index.html, images: assets/filmmaker/packages/). It is sent directly to clients, so keep it out of every menu, page list and sitemap permanently, and keep it noindex, nofollow. Its bp-standalone meta tag tells the publish script to leave its header alone. Every text exists in English and Romanian: always update both.
