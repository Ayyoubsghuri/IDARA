## New in {{VERSION}}

- **A report from a recording is written from corrected words.** The transcription mishears some words. Before the notes and the report, the model now corrects the spelling, the grammar and the misheard words of the text, part by part, once. A figure is never changed: when the same thing was heard with two figures, the chat gives both with their times, to check by ear.
- **"Fix the Arabic in it" goes over the whole Word file**, not only the sentence you quote: spelling, grammar, misheard words, spoken Moroccan put into written Arabic. The layout and the figures stay. Repeated lines and scraps of speech are taken out. The chat lists the words changed and the lines removed. In French and English too.
- **Cleaner reports from recordings**: no more "content:", "who speaks:" or cut-off sentences left at the end of a chapter.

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
