## New in {{VERSION}}

- **A new design and a new logo**: fire that fades to black, dark glass, and a molten ball that breathes when ORDO is ready, listens to your voice, and turns while it works. The logo is the O of ORDO: that ball, in eclipse. The terminal and the opening screen follow it. Light theme and the other accent colours are still in the settings.
- **`ordo` in cmd can use your other programs and online services**: ask in your words ("cut this video", "add it to my Notion", "make the logo in Inkscape"). It looks in a list of 542 (54 programs it drives by command, 32 command lines, more than 450 services, 183 of them with a direct connection), says what is missing, and can work in the window of any other Windows program. `/apps` shows them, `/key <service>` keeps the key of a service. It asks you before it runs a program, connects, sends or clicks.
- **More for `ordo` in cmd**: Python, long commands in the background, a plan shown with its steps, questions with a list of answers, ways of working it keeps and uses again (`/skills`), and search in your earlier conversations.
- **Presentations with real work in them** (Claude, ChatGPT, Grok): 27 new styles, comparisons, large figures, quotes, full-page photos and drawings, a part of an SVG drawing or a page as a picture. The model **sees the slides it made**, is told what looks thin (few slides, only text, titles that say nothing), and corrects them before you see them.
- **Claude, ChatGPT and Grok are no longer led like a small model**: no guessed file opened for them, no separate plan and reviewer. They read whole files, see pictures and pages, do the work instead of asking "shall I?", check it once with fresh eyes, and **remember what they read and made** when you write "make it better".
- **Limits on the size of your data are for local models only**: an online model gets whole documents, whole tables and the whole conversation (up to 400,000 characters in one result). What protects you stays for every model: your keys are never shown to it, ORDO asks before it deletes, runs or sends, and a file goes to a website only when you ask.
- **An old model says so**: "gpt-4o" is from 2024. The menu and cmd show the year and name a newer one that your key gives.
- Fixed: a file renamed to `.pptx` is no longer taken for a presentation, `create a spreadsheet` refuses that name, the text no longer appears several times when you scroll up in the Windows terminal, programs inside a Python environment (`vm`, `venv`) are not read as your files.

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
