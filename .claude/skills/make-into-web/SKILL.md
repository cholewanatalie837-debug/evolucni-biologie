---
name: make-into-web
description: Turn a document from this repository (e.g. a .docx or its Markdown version) into a web page. Use when the user asks to make a document into a web page, website or HTML. TODO: refine this description; Claude reads it to decide when to use the skill.
---

# Make into web

TODO: One or two sentences on what this skill produces and for whom (e.g. a study page for students of evolutionary biology).

## Input

- Source document: TODO (e.g. `Člověk.docx`, or the Markdown from the markitdown skill)
- Images: TODO (e.g. the `images/` folder)

If the source is a Word file, convert it to Markdown first with the markitdown skill.

## Steps

1. TODO: Read the source document.
2. TODO: Decide on the page structure (sections, headings, navigation).
3. TODO: Build the HTML page.
4. TODO: Check the result (links, images, Czech diacritics).
5. TODO: Publish or save it (where?).

## Output

- Format: TODO (single `index.html`? several pages? a published artifact?)
- Location: TODO (e.g. `web/`)
- Language: Czech. Keep all diacritics and set `<html lang="cs">` and UTF-8 encoding.

## Style

- TODO: Colors, fonts, layout
- TODO: Should images have captions? Should the page have a table of contents?
- TODO: Anything to leave out from the source document?

## Notes

- TODO: Rules, things to avoid, examples of good output.
