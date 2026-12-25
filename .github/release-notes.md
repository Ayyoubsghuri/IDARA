## New in {{VERSION}}

- **Each conversation reads its files itself.** A PDF or a scan given in a new conversation is read anew: what an older conversation read, or what you corrected there, no longer appears. In the same conversation it is still read only once.
- **"Scan it again"** (also in French and Arabic) reads the file again in the same conversation.
- The Excel file of extracted tables no longer replaces the one another conversation made: the new one is called "NAME 2".

New in 1.40.0:

- **Spelling of Arabic tables: ORDO suggests, you decide.** In a table read from a scan, or opened in the Excel panel, the words that look wrong are yellow: "بحتفظ" → "يحتفظ", "النسبالمثالي" → "النسب المثالي". Click one to correct it, in this cell or in all of them, or keep it as it is; then *Correct all* does the others. Nothing is changed without you.
- **The same in the Excel file.** The doubtful cells are yellow with a note, and a last sheet lists them with the suggestions and a link to each cell. What you corrected or kept on the board is followed when you ask for the Excel file again.
- **Arabic tables begin at the right.** On the board and in the Excel panel, the first column of the paper is now the first at the right.
- **Better tables on the board**: borders, names of the columns, more room.
- **Excel files that look finished**: names of the columns in colour, borders, widths that fit the text, totals in bold, filters, first row always in view, ready to print. The data stays in the same cells. (A very big file, over 6 MB, keeps the plain look.)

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
