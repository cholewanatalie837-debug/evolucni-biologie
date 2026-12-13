---
name: make-into-web
description: Turn a document from this repository (e.g. a .docx or its Markdown version) into a web page.
---

# Make into web

Take a document from this repository (e.g. a .docx or its Markdown version) and turn it into a web page or update existing webpage.

## Input

- Source document: (e.g. `Člověk.docx`, or the Markdown from the markitdown skill)
- Images: (e.g. the `images/` folder)

If the source is a Word file, convert it to Markdown first with the markitdown skill.

## Steps

1. Read the source document.
2. Decide on the page structure (sections, headings, navigation). The target page will be a single HTML page, not a multi-page website.
3. Build the HTML page using the daisyUI skill.
4. Check the result (links, images, Czech diacritics).
5. Save it into the `docs/` folder (GitHub Pages publishes from there). Copy any images into the `docs/images/` folder.

## Output

- Single HTML page in the `docs/` folder (named so GitHub Pages can publish it), with any images in the `docs/images/` folder. Use only relative links (e.g. `images/x.png`), since the site is served from a subpath.
- Literature - references, if any, should be included at the end of the page. Link to the literature section from the text as sources.
- Use `style.css` files for additional styles
- Use `script.js` files for additional scripts
- Keep it simple, clean, and readable. Avoid unnecessary complexity.
- The page should be responsive and work well on different screen sizes.
- Add an article-style navigation bar at the side of the page on desktop and at the top of the page on mobile.
- Should be compatible with all modern browsers (Chrome, Firefox, Edge, Safari).

## Style

- DailyUI style
