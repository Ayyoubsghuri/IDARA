## New in {{VERSION}}

- **Reading aloud starts after the first sentences**, and the rest is made while you listen; before, a long document was silent until all its sound was ready. Stop now really stops the voice, and keeps what was said so far.
- **"Read it for me" reads the file ORDO just made**, not the recording it came from. "It", "the report" or "the Word" mean that file for the other requests too, unless you name the recording. Technical notes of ORDO are no longer read aloud, and it says so when a very long file is read only in part.
- **PDFs look like the preview**: the same fonts, sizes, colours and tables as the document you see in ORDO, instead of the green style and, before 1.35.6, Tahoma.
- **Big files use the board too.** Ask for a summary, the points or a report of a long PDF, Word, PowerPoint or text file: ORDO reads it once, part by part to its last page, and puts its notes on the board, one card for each subject with its page. Correct or delete a card, and later answers and reports follow. A precise question about a file is still answered at once by a search in it.
- **Arabic PDFs are read with normal letters** when a big file is read: some hold the printed shapes of the letters, which a model reads badly.

The changes of the versions before: [CHANGELOG](https://github.com/Ayyoubsghuri/Ordo/blob/main/CHANGELOG.md).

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
