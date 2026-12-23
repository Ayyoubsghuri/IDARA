## New in {{VERSION}}

- **ORDO starts in light mode**, with a light logo: a ring of fire around a light heart, in the window, on the opening screen and as the icon of the app. If you already use ORDO, it turns light once and keeps your colours. Dark: Settings (**Customize workspace**) → **dark**, and it is remembered, also by the opening screen.
- **About half the tokens with Claude, ChatGPT and Grok**: a presentation made from a file, then corrected, went from 339,000 tokens sent to 173,000 (ChatGPT) and from 349,000 to 187,000 (Claude). Most of it was the description of all 92 tools, sent again with every call. Now a request starts with about 20 tools, and the model fetches any other by its name when it needs it: no tool was taken away.
- **Long results come in parts**: the model gets the first part of a long document, table, page or output, and reads on, or looks for words in it, when it needs more. What it read long ago is shortened. Nothing is refused, and it can ask for up to about 100,000 tokens in one piece.
- **You see what an answer used**: the tokens are under each answer in the window (hold the mouse on them for the details) and in cmd, with the part that came from the provider's cache, which costs much less.
- Models of your computer are not touched by this: they get the same tools and data as before.
- **No more file name printed on top of a document**: the preview, the PDF and the Word export show only what is written in it, and a title only when the document has one. A letter never gets one.
- One logo instead of two while ORDO thinks.

## Download

- **[ORDO-Setup-{{VERSION}}.exe](https://github.com/Ayyoubsghuri/Ordo/releases/download/v{{VERSION}}/ORDO-Setup-{{VERSION}}.exe)**: the installer. Take this one: it also gives `ordo` in cmd. No admin rights needed.
- [ORDO-{{VERSION}}-portable.exe](https://github.com/Ayyoubsghuri/Ordo/releases/download/v{{VERSION}}/ORDO-{{VERSION}}-portable.exe): one file that runs without installing (without `ordo` in cmd).

You already have ORDO? Install over it: your files, settings and models stay.

If Windows says "Windows protected your PC" (the exe is not code-signed): **More info → Run anyway**.

## First time

1. Open ORDO and choose a model: **Claude, ChatGPT or Grok** with your API key, or any free model on your computer with [Ollama](https://ollama.com/download).
2. Tip for local use, with 24 GB of graphics memory: `ollama pull qwen3.6:35b-a3b` (about 24 GB).
3. Ask, or attach Excel, CSV, Word or PDF files with **+**. Your files and the results are in **Documents\ORDO**.

**In cmd**: open a folder, type `cmd` in its address bar, then `ordo`. It works on the files of that folder.

[What changed in the earlier versions](https://github.com/Ayyoubsghuri/Ordo/blob/main/CHANGELOG.md)
