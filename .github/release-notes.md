## New in {{VERSION}}

- **Fewer tools with Claude, ChatGPT and Grok**: five helpers made for the small models of a computer are not sent to them (acronym lookup, calculator, simple statistics, current time, the second "create document"). Nothing is lost: the date, the time and the meaning of the acronyms come with the request, they calculate with code, and Word reports are made as before. The models of your computer keep every tool.
- **Claude, ChatGPT and Grok**: add your own API key (Settings → **AI models**, or `/key` in cmd) and choose their models in the model menu, next to those of your computer. Any other model of these providers can be written by its name.
- **No model is imposed or downloaded any more**: "Install the model" is gone, and `setup.bat` only installs the app. Take any model of Ollama, a GGUF file, or an API key. `qwen3.6:35b-a3b` stays as a tip for local use.
- ORDO never goes to an online model by itself: if Ollama is closed, it says so. The keys stay on your computer, out of reach of the model and of the commands it runs.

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
