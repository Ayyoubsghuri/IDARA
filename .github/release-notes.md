## New in {{VERSION}}

- **Darija model (optional).** Settings → *Darija model*, or `/darija` in cmd: a model that knows Darija, such as Atlas-Chat 9B, puts the Darija of a recording into standard Arabic before the notes are made. It goes over a recording only once, sentence by sentence, and it is kept; stopped in the middle, it goes on from there. Your usual model does all the rest. A sentence whose figures change, or whose "no" is lost, is not taken. Such a model still makes mistakes: check what matters. Without one, nothing is converted. This takes the place of the *Writing model* of 1.37.3.
- **A report is no longer a copy of the talk.** The notes and the pages of a recording are written in the words of a report; only figures, dates, names and titles stay exact. A page that repeats phrases of the speech (nine words or more in a row) is written again.
- With a Darija model, a recording read before is converted once, without transcribing it again, and its notes are made again. Notes that you changed on the board stay as they are.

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
