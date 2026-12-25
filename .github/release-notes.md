## New in {{VERSION}}

- **ffmpeg for your videos, in the window and in cmd.** Ask to cut, join, compress, convert, turn, subtitle, put a logo, make a GIF, take pictures out of a video… The AI writes the ffmpeg command, ORDO runs it. Your first file is never changed: the result is a new file. Nothing to install yourself (about 40 MB, downloaded the first time).
- **"Cut this video" starts at once.** A video attached only to be cut or converted is no longer transcribed first.
- **HyperFrames, with Claude, ChatGPT and Grok only.** For a video with its own design, the model writes a page (HTML) and HyperFrames films it on your computer; the model then looks at moments of the film and corrects it. Downloaded with the first such video (about 145 MB on the disk), its statistics and cloud are off. Local models keep the video templates.
- **Playwright for harder work on websites.** The same steps on many pages, a long form for each row of an Excel file, waiting for something: the AI writes one script and it runs in your Edge or Chrome, with a profile of its own. ORDO asks you before it sends, pays, publishes, deletes, or gives a file to a site, and it never types a password.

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
