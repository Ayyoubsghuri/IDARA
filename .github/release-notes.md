## New in {{VERSION}}

- **Scanned tables are checked column by column.** ORDO now marks in yellow a date that does not exist (34/05/1990), a card or telephone number with another length than the others of its column, a row number that is missing or repeated, and a total that does not add up. The reason is written on the cell, in the Excel file too.
- Such a cell is read once more, larger. If the new reading fits the column, it is only suggested: ORDO never changes it by itself. Keep it, take the suggestion, or type what the paper says.
- Figures that were read in two ways are yellow too, no longer only written under the table. This also works in French tables.
- It is for scans read from now on; other tables are not checked this way.
- **Docling says where it reads.** While a PDF is read, ORDO now shows "on the graphics card", or "on the processor" with the reason: the card is not set up yet, it has no room, or it failed. The settings tell how much memory of the card was really used.
- Choosing the processor for transcriptions no longer takes the card away from Docling. When the card is full, ORDO waits longer for the chat model to leave it.

New in 1.43.0:

- **A much better web search**, free and without a key: ORDO now uses the Parallel search, made for AI, which gives the text of the pages and not only their titles. Answers have facts, prices and links, in seconds, in Arabic, French and English.
- "Laptops under 3500dh in Morocco": shops that do not open for ORDO are no longer lost, their products and prices are taken from the text of the search. A price that is not clearly the one of a product is left out, and what is out of stock is marked.
- In Settings, *Better web search (Parallel)* switches it off. Only the words searched are sent to parallel.ai, never your files. Off, or when it does not answer: DuckDuckGo and Bing, as before.

New in 1.42.2:

- **ORDO goes further before it answers.** When the search results or the page it opened do not say what you asked, ORDO now searches inside the site by itself (its search box, its map, its links) and only then answers.
- **It knows what a website has.** Every page it opens now comes with the site's real menu and addresses, hidden menus included, so it no longer makes addresses up. If it still tries one that does not exist, it goes back to the site's home page and searches from there.
- Search results are only a way in: the pages themselves are opened and read, also those that need a real browser, and the best one stays open in front of you instead of the DuckDuckGo list.
- A site that refuses programs is told to you, and the answer is looked for elsewhere. The price of a passport, a ticket or fuel is no longer searched in shops.

New in 1.42.1:

- **ORDO goes inside the websites**: "search inside 10 websites about laptops under 3500dh in Morocco" opens the shops one by one, looks at their next pages, keeps what is at your price, leaves out bags and chargers, and opens product pages to read their details. You get the list with links, and an Excel file. A site that refuses programs is replaced by another and named.
- It works for "find me a phone under 2000dh", « cherche dans 10 sites… », "قلب ليا على لابتوب بأقل من 3500 درهم", and "just search any website" said after a request. ORDO no longer asks you which websites, and no longer looks in your files for it.
- "Search 8 websites about…" on any subject opens that many different websites and goes inside them.
- **Undo in the window**: say "undo", "annule" or "تراجع". The file made by your last request leaves the results, a result that was changed is put back as it was. The files you attach are never changed.
- **"Fix the rotation" of a PDF in one go**: the model no longer guesses the degrees; ORDO looks at each page, unless you give the degrees or the side.
- ORDO remembers the files it made even when it wrote nothing with them, and always says when a file is ready.
- The progress of a scan stays still on the main page: only the percentage and the page change.
- A result is no longer named resultats_resultats_….

New in 1.42.0:

- **Archives, in the window and in cmd** (*Archive*): ORDO opens .zip, .rar, .7z, .tar, .gz, .iso, .cab…, also with a password or cut in parts, and makes .zip, .7z and .tar. You do not need WinRAR to open a .rar. To make a .rar, WinRAR must be installed: its format belongs to it.
- **Make files smaller** (*Make smaller*): "compress this PDF under 2 MB". Works on PDF, pictures, Word, PowerPoint and Excel files with pictures, videos and sounds. The originals are kept.
- **Attach archives and larger files**: .rar, .7z and other archives can be attached, and archives, PDF and Office files can be up to 200 MB (20 MB before).
- **Tools that only cmd had are now in the window**: resize or convert many pictures, convert many files, and look at the pages of a PDF (with a model that sees pictures).
- The pages of a PDF can be saved as pictures (PNG or JPG).
- **Faster on the file itself**: to make a PDF smaller, turn its pages or open an archive, ORDO no longer reads the whole document first.
- The review no longer calls the files of an archive, or smaller and turned files, "too short".

New in 1.41.8:

- **The window no longer stays black.** When the page, its process or the one of the graphics card stops, ORDO shows the window again by itself. An error in one panel or one message stays there, with "Show it again"; the rest keeps working. The reason is written in `Documents\ORDO\.ordo\window.log`, on your computer only.
- **"Fix the rotation" of a PDF looks at each page** and turns only the wrong ones, each in its own direction (needs Docling). When all the pages are already right, ORDO says so and changes nothing.
- **Scans on their side are turned before they are read**, so their tables come out right.
- A scanned PDF that was turned, joined or split is no longer judged "too short" by the review, and the model no longer tries again and again to start Python.

New in 1.41.7:

- **Docling can read on your NVIDIA graphics card.** Settings → Documents and sound → "Docling on the graphics card" → Install (2.2 GB, one time; 7 GB free during the installation; driver 580 or newer). The layout, the tables and the letters of scans are then computed on the card. In cmd: `/docling card`. When the card has no room, or something fails on it, the processor reads the file as before, and the settings say why.
- **PDF files open faster**: Docling gets ready as soon as you attach a PDF, while you write your question.

New in 1.41.6:

- **Select the yellow cells you want to keep.** "Select" above a table lets you click several yellow cells, then "Keep selected as is" or "Correct selected" for them all together. "Select all" takes them all, and you can take some out. It works in the Excel panel and on the board; the other yellow cells stay to check.
- A cell kept as it is stays kept when you delete another row or column in the Excel panel.

New in 1.41.5:

- **The spelling check knows Morocco.** About 1,700 words of Moroccan places (regions, provinces, communes, towns), family names, first names and offices were added. When a scan misreads one of them by a dot or a letter, the right name is suggested much more often: in a test on names read with one wrong letter, 123 of 143 in place of 45; on places, 179 of 194 in place of 90. It still only suggests: you decide.

New in 1.41.4:

- **Spaces in the wrong places are found.** In an Arabic table read from a scan, "عب دالواح دتصحي" is now marked as a whole, with "عبد الواحد تصحيح" as the suggestion. You still decide for each one.
- **A long text keeps PaddleOCR's reading.** When the two readers saw different numbers in a cell, the text of the first one, with its misplaced spaces, could replace the better one. Now this happens only in a cell that is a number; in the others the doubt is shown.

New in 1.41.3:

- **PaddleOCR gives the graphics card more to do.** The cells of a table were sent one after the other, so the card mostly waited for the processor. With a graphics card, four cells are now read at the same time.
- **PaddleOCR and the transcription work on the graphics card again when the chat model fills it.** The chat model (Ollama) stayed in the memory of the card, so there was no room and the processor did the work. Now ORDO asks Ollama to let it go first; it comes back by itself at the next answer.

New in 1.41.2:

- **The same PDF given twice can be merged with itself.** Before, ORDO saw one file and said "merge needs at least two PDF files".
- **Two different files with the same name** in one conversation no longer replace each other: the second one is called "NAME_2".

New in 1.41.1:

- **What you correct or keep is saved in the table.** In the Excel panel, every change goes into the Excel file in "resultats" and onto the board at once; a line under the title says so. What you correct on the board goes into the Excel file and the panel. If the file is open in Excel, or was changed there, ORDO says so and does not write over it.
- **Every word to check can be seen.** A doubtful word in the names of the columns was counted but not yellow: now it is, and it can be clicked. "Show it" brings the next yellow word into view, with its choices.
- **PaddleOCR reads table cells about twice as fast**: a small cell is no longer enlarged to the size of half a page. On a test table of 72 cells, without a graphics card: 176 seconds in all in place of 294, with 68 cells exactly right in place of 69. Nothing has to be downloaded again.

New in 1.41.0:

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
