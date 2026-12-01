# Study Buddy

A no-build static website built with HTML, CSS, and JavaScript. The website is organized for Cloudflare Pages deployment, with its published files in `public/`.

## Live website

[Study Buddy](https://study-buddy-site.pages.dev/)

## Run locally

Open `public/index.html` in a browser, or serve the `public/` directory with a local static file server. No package installation or build step is required.

## Practice exams

The Practice Exams feature runs in the browser and does not send study material to an AI service. Students can use pasted notes or uploaded `.txt`/`.html` files for simple exact-wording checks, or take the built-in HTML sample exam for concept questions. PDF and Word files can be selected as study material, but their text is not extracted in this version. Note-based checks are intentionally limited and are not a substitute for AI-generated questions that test understanding.

To generate reliable concept questions from arbitrary notes, connect a secure backend endpoint to an AI provider and keep its API key in an encrypted Cloudflare secret. PDF/Word support would also require server-side document text extraction. Do not put provider keys in browser JavaScript.

## Interactive learning games

The browser-only games include a term-and-definition matching round, multiple-choice HTML trivia with explanations and points, and HTML fill-in-the-blank questions with answer checking and restart controls. Questions and terms are based on the built-in sample HTML study guide. The games continue to use that sample content even when a student has added personal study material; the page identifies this clearly and does not claim to read or use those notes. No AI service is connected.

## Deploy with Cloudflare Pages

The static site is deployed to the Cloudflare Pages project `study-buddy-site`, with `main` as its production branch. The root `wrangler.jsonc` declares `./public` as the Pages output. The site was deployed directly using Wrangler; this Pages project is separate from the existing Cloudflare Worker, and no Git-connected build is configured.

To publish changes, authenticate Wrangler with `wrangler login` if needed, then run:

```sh
wrangler pages deploy public --project-name study-buddy-site --branch main
```

This is a Direct Upload project; pushing to GitHub does not automatically deploy it.

## Testing and verification

- Confirmed the production deployment with `wrangler pages deployment list --project-name study-buddy-site --json`; Cloudflare reported a production deployment on `main`.
- Checked the live homepage, stylesheet, and JavaScript; each returned HTTP 200. The sample guide's `.html` URL redirects to `/sample-study-guide`, which returned HTTP 200.
- Parsed the homepage markup and confirmed there were no duplicate IDs and all JavaScript ID selectors referred to existing elements. `git diff --check` passed.
- Browser-based interaction testing of the practice exams and games was not performed as part of this deployment check.

## AI assistance

GitHub Copilot assisted with implementing and refining parts of the HTML, CSS, and JavaScript features; documenting the project; and troubleshooting and deploying the static site. The project author supplied the feature requirements and deployment decisions. AI assistance was used as a development tool, not as a service connected to the website. The author should review and understand the submitted code and verify the site against the course rubric.

The website's practice exams and learning games use built-in sample HTML content or limited local wording checks. Study materials are not sent to an AI service, and AI tutoring is not connected.

## Future AI and document processing

This starter does not send study material to an AI service or process PDF/Word contents yet. The front end does not contain API keys. For secure AI tutoring or server-side document processing, add Cloudflare Pages Functions under a root-level `functions/` directory (or use a Cloudflare Worker), make the browser call those endpoints, and store provider credentials as encrypted Cloudflare secrets rather than in `public/` or frontend JavaScript.

When adding that backend, configure its required bindings/secrets in the Cloudflare dashboard for each environment (production and preview), and use `wrangler pages dev public` for local development with local secret values kept out of Git. Add only the required secret names to Wrangler configuration; never commit secret values. If backend runtime bindings require additional Wrangler settings, add them to `wrangler.jsonc` at that stage.