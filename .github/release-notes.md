## New in {{VERSION}}

- **Scanned tables are read cell by cell.** PaddleOCR gets each cell alone, framed by the ruled lines of the table, so it no longer mixes up small letters or misses the numbers and dates of a crowded cell. With a graphics card this is done for every table that has clear rows; without one, for up to 120 cells (about 3 seconds each), or for all with "Best accuracy for scans".
- **Excel no longer says "We found a problem with some content"**: the files leave out nothing that Excel needs, so the table also keeps its side: an Arabic table begins at the right.
- **Excel tables easier to read**: wider columns, and rows no higher than their text.
- **All the tables of a file, one tab each**: the Excel panel shows every sheet, what you change in each is kept, and the download holds them all.
- **Fixed: "A JavaScript error occurred in the main process"** (ENOTEMPTY) when a table was downloaded as Excel.
- **It no longer gets stuck.** When PaddleOCR repeats the same words again and again, it is stopped at once.
- A cell where the two readers see different numbers is looked at once more, larger, and marked if it stays doubtful.

New in 1.40.1:

- **Each conversation reads its files itself.** A PDF or a scan given in a new conversation is read anew: what an older conversation read, or what you corrected there, no longer appears. In the same conversation it is still read only once.
- **"Scan it again"** (also in French and Arabic) reads the file again in the same conversation.
- The Excel file of extracted tables no longer replaces the one another conversation made: the new one is called "NAME 2".

New in 1.40.0:

- **Doubtful words in the Excel file.** Their cells are yellow with a note, and a last sheet lists them with the suggestions and a link to each cell. What you corrected or kept on the board is followed when you ask for the Excel file again.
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
