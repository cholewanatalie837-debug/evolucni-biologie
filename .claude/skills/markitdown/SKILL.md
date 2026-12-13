---
name: markitdown
description: Convert documents to Markdown with Microsoft MarkItDown so their content can be read, searched, quoted or edited as text. Use when reading or extracting text from Word (.docx), PowerPoint (.pptx), Excel (.xlsx/.xls), PDF, EPUB, HTML, CSV/JSON/XML, Outlook (.msg) or ZIP files in this repository, or when the user asks to convert a file to Markdown.
---

# MarkItDown

MarkItDown (v0.1.10, installed from `markitdown-main.zip`) lives in the repo's virtual environment at `.venv/`. Call it there, not a global `markitdown`.

## Convert a file

From the repository root:

```bash
PYTHONIOENCODING=utf-8 .venv/Scripts/markitdown.exe "Člověk.docx"
```

Write the result to a file with `-o`:

```bash
PYTHONIOENCODING=utf-8 .venv/Scripts/markitdown.exe "Člověk.docx" -o "Člověk.md"
```

Set `PYTHONIOENCODING=utf-8` every time. The documents here are in Czech, and without it Windows prints diacritics (č, ř, ě…) wrong when output goes to stdout.

In PowerShell:

```powershell
$env:PYTHONIOENCODING = 'utf-8'; & .\.venv\Scripts\markitdown.exe 'Člověk.docx'
```

## Useful options

- `-o FILE`: write to a file instead of stdout.
- `-x EXT` / `-m MIME`: hint the input type when reading from stdin (`cat file | markitdown -x docx`).
- `--keep-data-uris`: keep embedded images as base64 data URIs (left out by default, which keeps output short).
- `--list-plugins` / `-p`: list or enable third-party plugins.

## From Python

```python
from markitdown import MarkItDown
result = MarkItDown().convert_local("Člověk.docx")
print(result.text_content)
```

Run it with `.venv/Scripts/python.exe`.

## Notes

- The output is meant for reading and analysis. It is not a faithful copy of the layout. To edit a .docx and keep its formatting, edit the Word file itself (docx skill) instead of round-tripping through Markdown.
- Don't commit generated `.md` files unless the user asks for them.
- If `.venv` is missing (fresh clone), rebuild it: `python -m venv .venv && .venv/Scripts/python.exe -m pip install "markitdown[all]"`.
