# UNC Program Static Assets

Public GitHub repository package for Airtable-generated event pages.

## Repository layout

```text
css/program.css
js/program.js
js/carousel.js
js/static-content.js
content/welcome.html
data/ads.json
assets/fonts/
assets/logo/
assets/ads/logos/
assets/ads/graphics/
```

## Upload

1. Create a public repository on GitHub.
2. Replace `OWNER` and `REPO` below.
3. Run:

```bash
cd /path/to/github-package
git init
git add .
git commit -m "Initial UNC program static assets"
git branch -M main
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
git tag -a v1.0.0 -m "v1.0.0"
git push origin v1.0.0
```

The repository must be public because Airtable and miniExtensions browser pages cannot authenticate to private raw files.

## CDN URL pattern

```text
https://cdn.jsdelivr.net/gh/OWNER/REPO@v1.0.0/PATH
```

Use a release tag or commit SHA, never `@main`, for production event pages.

## Airtable formula fields

Create `{GitHub Owner}`, `{GitHub Repo}`, and `{Asset Version}` fields.

CSS URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/css/program.css"
```

Program script URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/js/program.js"
```

Carousel script URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/js/carousel.js"
```

Static content script URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/js/static-content.js"
```

Welcome URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/content/welcome.html"
```

Sponsor manifest URL:

```text
"https://cdn.jsdelivr.net/gh/" & {GitHub Owner} & "/" & {GitHub Repo} & "@" & {Asset Version} & "/data/ads.json"
```

## Formula-generated page HTML

The Airtable formula should output this structure, replacing `{...}` with formula fields:

```html
<link rel="stylesheet" href="{CSS URL}">
<script defer src="{Program Script URL}"></script>
<script defer src="{Carousel Script URL}"></script>
<script defer src="{Static Content Script URL}"></script>

<div id="welcome-container" data-welcome-url="{Welcome URL}"></div>
<div id="sponsor-container" data-ad-manifest-url="{Sponsor Manifest URL}"></div>

{Generated Airtable Body Content}
```

The generated body content must contain:

```html
<button id="text-size" type="button">Text size: A+</button>
<button id="print-page" type="button">Print / Save PDF</button>
<form id="feedback-form">...</form>
<p id="survey-confirmation"></p>
```

The static `program.js` expects those IDs. If the Airtable body uses different IDs, update `program.js`.

## miniExtensions requirement

The formula output must be rendered as raw HTML or in an iframe/document that allows external scripts to execute.

If miniExtensions uses `container.innerHTML = generatedHtml`, script tags inserted through `innerHTML` normally do not execute. Use one of:

- Raw HTML rendering mode.
- An iframe with `srcdoc`.
- A document/iframe created by miniExtensions.
- A renderer that creates script elements with `document.createElement("script")`.

CSS links generally load through `innerHTML`, but scripts often do not.

External scripts and CSS must also be allowed by any iframe sandbox or Content Security Policy.

## Welcome content

`content/welcome.html` is an HTML fragment, not a complete document. `static-content.js` fetches it from `{Welcome URL}` and inserts it into `#welcome-container`.

For event-specific welcome messages, use an Airtable field instead of the static fragment.

## Sponsor manifest

`data/ads.json` contains sponsor names, logo paths, graphic paths, URLs, and alt text.

Relative paths are resolved from the manifest URL. For example:

```json
"logo": "assets/ads/logos/sponsor-placeholder.svg"
```

becomes:

```text
https://cdn.jsdelivr.net/gh/OWNER/REPO@v1.0.0/data/assets/ads/logos/sponsor-placeholder.svg
```

That is incorrect because relative paths are resolved from `data/ads.json`.

The current manifest paths are relative to `data/`:

```json
"logo": "../assets/ads/logos/sponsor-placeholder.svg"
```

The current `ads.json` uses `../assets/...`, which resolves from `data/` to the repository root `assets/`.

## Updating assets

1. Replace files in the repository.
2. Commit the changes.
3. Create a new tag, such as `v1.0.1`.
4. Push the tag.
5. Update `{Asset Version}` in Airtable.

Existing event pages remain pinned to their previous tag.
