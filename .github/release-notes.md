## New in {{VERSION}}

- **Scans are read by PaddleOCR-VL 1.8**, on your computer, in Arabic and French. Attach a scanned PDF, or a photo of a document and say what you want from it: Docling finds the texts and the tables on the page, PaddleOCR-VL reads each one. It is downloaded with the first scan (1.8 GB, one time); Settings → *Reader of scans*, or `/scan` in cmd. A graphics card is used when it has room; without one a page takes about a minute, and beyond 6 pages only the tables are read by it.
- **What was read is saved on the board** of the conversation: a card for each page (up to 12 pages) and one for each table. A file is read once.
- **"Put all the tables in Excel"** makes one Excel file, a sheet for each table. A table you corrected on the board goes corrected into Excel; one you deleted is left out. When the two readers see different figures, ORDO tells you which ones to compare with the paper.
- **Numbers from PDF and Word tables are right in Excel**: "1.245" beside "3.450.000,00" is now 1245 (it became 1.245), and "87 %" is a number Excel can use. When a table does not show which one it is, the cell keeps what is written. A column under a joined title keeps it: "Budget (MDH) - Prévu".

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
