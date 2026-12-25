## New in {{VERSION}}

- **Scans are read more exactly.** A tilted page is straightened first, and each table is given to PaddleOCR-VL as sharp as it can use.
- **Crowded tables with small text** (12 columns, 20 rows…) are read a few rows at a time, larger. Words of a cell written on several lines are no longer stuck together, and the empty column at the edge of a photo is gone.
- **Scans with a hidden text are read again.** Many scanners put their own text, often wrong, behind the picture: ORDO used to believe it. Now it reads the picture itself.
- **Figures are checked.** A figure or a word the two readers see differently is looked at again, alone and larger: two readings that agree are believed. When a table has a total, each column is added up. What is still not sure is written under the table on the board (⚠ To check on the paper), never put into the Excel file as a remark.
- **Best accuracy** (Settings → *Best accuracy for scans*, or `/scan best` in cmd): every page is read fully by PaddleOCR-VL, also in long files, and each table twice. Slower; off at first.
- A scan read by 1.38.0 is read again once, the next time you use it. If you had corrected it on the board, your version stays as it is.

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
