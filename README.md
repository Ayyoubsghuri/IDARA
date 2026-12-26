# IDARA

**[Download for Windows](https://github.com/Ayyoubsghuri/IDARA/releases/latest)** (once a release is published)

AI agent for **office and administrative work** in Morocco. You choose the model: any model of
[Ollama](https://ollama.com) on your own computer, or **Claude**, **ChatGPT** and **Grok** with your API key.
Its instructions are not inside the model: the app gives it `data/system_prompt.md` and its tools.

It answers in Arabic, Darija, French or English and can:

- write **official letters**, reports, presentations and spreadsheets, and explain administrative **acronyms**;
- follow the **news** of the Moroccan press, search the **web**, make **videos**;
- **understand your files**: Excel, CSV, Word (.docx), PDF (scans too, read with [Docling](https://github.com/docling-project/docling)), attached with the **+** button;
- **manipulate Excel**: split by a column (one Excel with a sheet per value, or separate files), filter, sort, select/rename columns, remove duplicates, merge files, statistics per group;
- create **charts** (interactive, exportable), **spreadsheets** (.xlsx) and **Word reports** (.docx, right-to-left for Arabic);
- in cmd, **use your other programs and online services** (`idara`, see [below](#other-programs-and-online-services));
- show everything in the **File Studio** beside the chat, where you can edit and export (Excel, CSV, Word, PDF, Markdown, SVG).

Every generated file appears as a download link under the answer and is saved in the `travail/resultats` folder.

## Desktop app (Windows .exe)

IDARA (called ORDO before 1.45; `ordo` in cmd still works, and who has `Documents\ORDO` keeps it) is also a normal Windows program: its own window, no browser, no Windows title bar or menu (IDARA's top bar is
the title bar; drag it to move the window, the minimise / maximise / close buttons are at its right end).

**Get the exe**, either way:

- **From GitHub**: every push builds it on a Windows machine (*Actions* tab → *Build Windows exe* → latest run →
  *Artifacts* → `IDARA-windows`). The zip contains:
  - `IDARA-Setup-….exe`: installer (Start menu + desktop shortcut, no admin rights needed)
  - `IDARA-1.0.0-portable.exe`: a single file to run without installing
- **On your PC**: double-click **`build-exe.bat`** (needs Node.js). The files appear in `release\`.

**First launch**: choose a model (see [Choose the model](#choose-the-model)). IDARA downloads none by itself. The app starts
Ollama when it is installed but not running.

Your uploaded and generated files are in **Documents\IDARA** (button *Ouvrir le dossier IDARA* on the start screen).
To change settings in the desktop app, create `Documents\IDARA\ordo.env` with the keys of `.env.example`.

Windows may show "Windows protected your PC" the first time because the exe is not code-signed: click
*More info* → *Run anyway*.

## Choose the model

The model menu is under the message box. In cmd: `/model`.

**Claude, ChatGPT, Grok (API key).** Settings → **AI models**: paste your key, then choose the model in the menu. In cmd: `/key`.

| | Key made at | Or in `.env` / `ordo.env` |
| --- | --- | --- |
| Claude (Anthropic) | <https://platform.claude.com/settings/keys> | `ANTHROPIC_API_KEY` |
| ChatGPT (OpenAI) | <https://platform.openai.com/api-keys> | `OPENAI_API_KEY` |
| Grok (xAI) | <https://console.x.ai> | `XAI_API_KEY` |

- The menu lists the models your key can use. Another one can be written by its name (`claude:<name>`, `openai:<name>`, `xai:<name>` with `/model`).
- Your messages, and what IDARA reads in your files to answer, are **sent to the provider**, and it bills your key. One request makes several calls:
  one for each round of tools, and one to check what was made (*Check the work* in the settings, `/fast` in cmd without it).
  A ChatGPT Plus, Claude Pro or SuperGrok subscription is not an API key.
- The keys stay in `.ordo-keys.json` in your user folder, readable by you only. IDARA sends each one to its provider and nowhere else;
  the page, the model and the commands it runs do not see them.
- IDARA never goes to an online model by itself: when Ollama is closed, it says so.
- **They can read all of your files, tables and pages, in parts**: first about 25 pages of a long document or the first rows of a long table, then the rest when the work
  needs it (up to about 100,000 tokens in one piece). Every word is paid for again at each step, so what is not needed is not sent. What holds for every model: the keys,
  the questions before deleting, running or sending, and no file of yours to a website without your request.
- They plan by themselves, see the pictures, pages and slides they make, check their work once before you see it, and keep in mind what they read and made in the conversation
  (until IDARA is closed; after that, the text of the conversation).
- **Take a recent model for real work.** The menu shows the year of an old one (`gpt-4o` is from 2024) and names a newer one of the same key.
- These models have **all the tools of IDARA**. A request starts with about 20 of them, chosen from your words; the model fetches the others by name when it needs them.
- **The tokens of each answer** are shown under it, in the window and in cmd, with the part that came from the provider's cache, which costs much less.
- Five small helpers for local models (acronym lookup, calculator, simple statistics, current time, *create document*) stay out of the list:
  they do the same with the other tools.
- Claude: when one of its recent models declines a request, Anthropic may answer with another Claude model in the same call.
  Claude Opus 5.6 needs an account with 30-day data retention.

**On your computer (Ollama, free, nothing leaves it).** Install [Ollama](https://ollama.com/download), then any model of
[its library](https://ollama.com/library), or a GGUF file (model menu → **Add a GGUF model…**).

> **Tip for local use:** `ollama pull qwen3.6:35b-a3b` works well with IDARA (about 24 GB; a GPU with 24 GB of memory, or 32 GB+ of RAM, slower).
> With less memory, a smaller one: `ollama pull qwen3:8b`.

## IDARA in the terminal (cmd)

Say the name of a file as you like ("the file gg", "الملف gg"): IDARA finds it and opens it itself. A model that refuses, only says that it made
the file, or has no tool calling is led step by step (`server/drive.ts`), and a file that was not made is never announced.

Open a folder, open cmd there (type `cmd` in the address bar of the folder), and type:

```
idara
```

IDARA starts in that folder and works on its files: say what you want, in Arabic, Darija, French or English.
The Setup adds the command (type it in a cmd opened after the installation), and **Open IDARA here** on a right click in a
folder (Windows 11: *Show more options*). The portable exe has no command.

- *"organize these files by type"*, *"rename the photos to visit_{n}"*, *"delete the duplicate files"*, *"zip the reports"*
- *"replace 2024 by 2025 in all the Word and Excel files"*, *"convertis tous les Word en PDF"*, *"make the photos smaller"*
- *"شنو كاين فهاد الملف budget.xlsx"*, *"write what is said in the audio files"*, *"what do you see in scan.jpg"* (with a model that sees pictures)
- *"fix the error in app.py and run it"*: it reads and edits code, and runs commands
- everything of the app too: Excel, Word, PowerPoint, PDF, charts, letters, news, web, videos. A chart is a file of the folder

**It asks first** (`y` / `n`) before it deletes, moves or renames files, changes several files, or runs a command; the exact list or command is shown.
**`/undo`** puts the folder back as it was before the last request (30 requests are kept; what a command did is not included).
It never leaves the folder, except through a command you accepted; in the folders of Windows it only reads.

| | |
| --- | --- |
| `/help` `/files` `/history` `/undo` | help, files here, what was changed, put it back |
| `/gguf` | add a model from a `.gguf` file or a page of Hugging Face |
| `/model gemma4:e4b` | another model; `/model` alone: choose it with the arrow keys; `/fast` fast mode, `/normal` leaves it, `/workmore` each page planned, written and checked one by one; `/think` show or hide the thinking; `/arabic` when Arabic is shown backwards |
| `/key claude` | use Claude, ChatGPT or Grok with your API key (it is not shown); `/key claude remove` |
| `/apps` `/apps edit video` | the programs and services IDARA can use; `/key notion` gives it the key of a service, `/apps remove notion` takes it away |
| `/tools` | your own Python tools; `/tools off <name>`, `/tools on <name>` |
| `/skills` | the ways of working it has kept; `/skills remove <name>` |
| `/readonly` | look only, change nothing |
| `/open report.docx` `/browser` | open a file, show the web page |
| `/resume` `/new` `/exit` | last conversation of the folder, a new one, leave |
| Esc, Tab, ↑ | stop the work, complete a file name, last requests |

### Other programs and online services

Ask in your words, in cmd: *"take the sound out of this video with Audacity"*, *"put these tasks in my Notion"*, *"draw the plan in Blender"*. IDARA looks in its list
(542 entries: 54 programs it drives by command, 32 command lines, the others online services, 183 of them with a direct connection), says what is not installed, and uses what is there.
A program that is not in the list is used through its window, like a person does (Windows only).

- It asks (`y` / `n`, or `a` = always for this one, until IDARA is closed) before it runs a program, connects to a service, sends something or clicks in a window, and shows exactly what.
- A service opens its own sign-in page in your browser, or takes a key: `/key <service>`. The key stays on your computer, goes only to that service, and the model never sees it.
- What you send to a service goes to its maker, under its conditions. The descriptions of the list are the words of the makers.
- Local models get these tools only when the request names a program or a service: their list stays short.
- Also: Python (`run_python`), long commands in the background, the plan with its steps, questions with a list of answers, kept ways of working, and search in earlier conversations.

The programs come from [CLI-Anything](https://github.com/HKUDS/CLI-Anything), the services from
[Awesome Agent-Native Services](https://github.com/haoruilee/awesome-agent-native-services) and [goose](https://github.com/aaif-goose/goose).

One request without a conversation: `idara "organize by type"`; `type notes.txt | idara "summarize"`; `idara --help` for the options.
From source: `npm run build:app`, then `node <IDARA folder>/cli/ordo.mjs` in any folder.

## Web version (install once)

You need **Node.js 20.19+** ([nodejs.org](https://nodejs.org)).

### Windows

1. Double-click **`setup.bat`**. It installs the app's dependencies.
2. Double-click **`start.bat`**. The browser opens on <http://localhost:3000>.

### macOS / Linux

```bash
./setup.sh
```

```bash
./start.sh
```

Then open <http://localhost:3000> and [choose the model](#choose-the-model).

## Use

- Ask a question, or click one of the starter prompts.
- Attach files with **+** (or drag and drop). They are saved in `travail/uploads/` and the agent sees their columns.
  Examples:
  - « قسم هذا الملف حسب المصلحة » → one Excel file per service
  - « Fais la somme des montants par service, un graphique et un rapport Word »
  - « رتب المستفيدين حسب المبلغ وارسم مبيانا للعشرة الأوائل »
- **Voice notes and audio**: record with the microphone button or attach an audio / video file (MP3, WAV, M4A, OGG,
  WEBM, MP4…, up to 200 MB). It is transcribed on your computer by fihrIA-ASR, which writes French, Arabic and
  Moroccan Darija as they follow each other in one recording. One hour of sound takes about a quarter of an hour on 4 cores. A voice note sent alone is your request, and its text appears in your message.
  A model that knows Darija can put it into standard Arabic before the notes are made, once, and it is kept
  (Settings → *Darija model*, or `/darija` in cmd), for example Atlas-Chat 9B, installed with one button there or with `/darija install`;
  without one, the Darija stays as it was said.
  Ask for a Word file or subtitles (srt, vtt), or "who says what": each line then has its speaker (a tool of about 140 MB, installed once).
  The model is downloaded once,
  the first time, into `travail/.ordo/models/`; after that it works offline. Ask for Voxtral (Mistral AI) by name to use it instead: two models of 3.2 and 3.6 GB, 11 GB of memory, about ten times slower.
- **Change a sound** (*Edit audio*): cut, remove a part, split, join, music under a voice, convert, volume, speed, less noise, no silences,
  the sound of a video. The first file stays as it was. ffmpeg (about 40 MB) is downloaded the first time
- **Scans and PDFs are read once for each conversation**; say "scan it again" to read one anew.
- **Check the spelling of an Arabic table**: the doubtful words are yellow on the board, in the Excel panel and in the Excel file, each with a suggestion; you correct or keep each one, and it is saved in the Excel file.
- **Archives** (*Archive*, window and cmd): opens zip, rar, 7z, tar, gz, iso, cab, with a password or in parts; makes zip, 7z and tar, and rar when WinRAR is installed.
- **Smaller files** (*Make smaller*, window and cmd): PDF, pictures, Office files, videos and sounds, by level or under a size in MB. The originals are kept.
- **Work on a video** (*ffmpeg*, window and cmd): cut, join, compress, convert, turn, burn subtitles, logo, GIF, pictures out of a video… in plain words, or an ffmpeg command. The result is a new file.
- **A video with its own design** (*HyperFrames*, only with Claude, ChatGPT or Grok): the model writes a web page, HyperFrames films it on your computer with your Edge or Chrome. Ask then for changes in words. Downloaded with the first such video (about 220 MB on the disk).
- **Automate a website** (*Playwright*): the same steps on many pages, or a form for each row of a file, in your Edge or Chrome with a profile of its own (sign-ins there are kept until you clear the data in Settings). Say "show me the browser" to watch or to sign in yourself.
- **Plan first** (local models): for each request the agent first writes a JSON plan in the thinking panel (intent, constraints,
  missing information, decision, steps, stop condition). It then executes those steps, asks you for what is missing
  (*clarify*), or explains why it cannot do it (*abstain*). Turn it off in Settings → *Plan before acting*.
- **Checked work**: an online model looks once more at what it made, then answers. With a local model, when the agent says it is done, IDARA reviews the real results (the text of the Word file, the rows of
  the Excel file, the tool outputs) against your request, your files and quality standards (e.g. a letter must
  have all its parts). Problems send it back to fix them, up to twice, before you see the answer.
  Turn it off in Settings → *Check the work*.
- **Any other task**: the agent writes and runs JavaScript (tool *Run code*) on your files, reads the result,
  fixes its own errors and tries again. Examples: « compare ces deux fichiers et liste les bénéficiaires en double »,
  « زيد عمود نسبة كل مصلحة من المجموع ورتب المصالح ». The code runs isolated in a worker: no internet, no
  system access, only the IDARA folder, 60 s limit. Click the tool card to see the code it ran.
- **GGUF models**: model menu → **Add a GGUF model…** Choose a `.gguf` file of the computer (those of Downloads, Documents and LM Studio are listed), or paste its page
  on Hugging Face. A model in several files, or with its picture part (`mmproj`) in the same folder, is added whole. In cmd: `/gguf`, `/gguf C:\models\model.gguf`,
  `/gguf huggingface.co/unsloth/Qwen3-8B-GGUF`. Ollama keeps its own copy: the `.gguf` file can be deleted afterwards.
- **Other models**: the model menu under the message box lists every model installed in Ollama, and those of your API keys.
  Local models without tool support are led step by step; thinking levels are used only by models that support them.
- **Web and browser**, live in the side panel (you can click and watch too), with tabs:
  - *Search the web*: searches and reads the first pages in one step; *Read web pages*: up to 8 at once
  - *Search inside the site*: goes through one website by itself (its search box, its map, its links several levels down, the next pages)
    until it finds, and gives the page with the way to it
  - *Open page* and *Use the page*: click, type, fill a whole form, choose, scroll, press keys, drag, upload, tabs, play / pause / seek
    videos. Several actions in one step, by the words on the page (« click Subscribe »)
  - *Web data to Excel*: tables, lists, comments, contacts, pictures, the details of a page or only the fields you name, through several
    pages, and the page of each row if asked
  - *YouTube*: search (all the result pages, by a word of the title), play, another one, details with comments, transcript, to Excel
  - *Live information*: weather, exchange rates, prayer times, places, Wikipedia
  - *Download* and *Save page* (PDF, picture, text)

  Clear orders (« open hespress.com », « scroll down », « play … on youtube ») are done at once, without a planning step. IDARA never types
  passwords (sign in yourself in the page), and asks before paying, sending, publishing, deleting or giving one of your files to a site.
  Can be switched off in the settings.
- **By itself, at a given time** (*Schedule*): "make the newspaper PDF every morning at 8", "كل صباح…", "chaque lundi…". Uses the Windows Task
  Scheduler (Setup version); list and remove them by asking. What needs a yes (deleting, moving, commands) is not done alone
- **Read aloud** (*Read aloud*): a text or a document with the voices of Pocket TTS (French, English, Spanish, German, Italian, Portuguese, Dutch;
  installed the first time) and, for Arabic, of VoxCPM2 (a man or a woman; 3.6 GB, the first time; 8 GB of memory; without a graphics card about 4 minutes for one minute of speech), also saved as WAV or MP3. **Compare documents**: two versions of a
  Word / PDF / PowerPoint / text file, word by word, with a Word table of the differences
- **News** (*Search news*, *Read article*, *Newspaper PDF*, *News video*, *News sites*): the 63 news sites and the classifier of
  [Delon](https://github.com/Ayyoubsghuri/Delon-News-Feed-Classifier). IDARA reads their feeds, uses their own search and Google News for
  older news, reads the articles and keeps the same story once (same link, copied text, or told again under another title), and prints the newspaper أخبار اليوم (or any topic) as an A4 PDF: laid out as a magazine with the photos of the articles: the news of **today**, or of the period you name ("this week", "3 أيام", "hier"). Needs internet
  « دير ليا فيديو ديال الأخبار », "news video of this week", "put them in a video": the same news as an **MP4 instead of the newspaper**,
  with the headline, photo, summary and source of each ("reel" = tall, for the phone).
- **Map videos**: « a map video of a trip from Rabat to Paris », countries lit up or coloured by a figure, your own places.
  The map (`data/map`) is made with Natural Earth, public domain, in its edition for Morocco; some towns of Morocco come from
  [GeoNames](https://www.geonames.org) (CC BY 4.0)
- **My tools**: your own Python scripts (`Documents\IDARA\my-tools`) and connected tools (MCP), used like the others and kept on
  your computer. The first line says what the script does; `def run(price: float, rate: float = 20)` says what it asks for; `needs: qrcode`
  names the libraries to download, `names: price with tax, prix TTC` other names for it. A script without `run` gets its arguments like on a command line
- **Start over**: Settings → *Clear data…*
- **Videos** (*Make video*, *Edit video*): MP4 made on your computer from scenes (titles, texts, lists, big numbers,
  animated charts and pictures), for screen, phone or square. They have music: the scenes change on its beat and it ends with the video ("without music" = silent). It does not film or invent images.
  Say how long ("a 5 minute video about the port of Tanger Med", up to 15 minutes) or "detailed": the film is researched and planned scene by scene, with photos and
  a voice that tells it (Pocket TTS; VoxCPM2 in Arabic), subtitles and its sources.
  Eight **templates**, chosen from the words of the request (« فيديو تهنئة », "news video", "reel for Instagram"),
  or by name (« بقالب رسمي », "use the news template").
- **Your map data (GIS)** (*Import map data*, *GIS layers*, *Search the map data*, *Edit map data*): attach a CSV or Excel file with
  coordinates, GeoJSON, KML / KMZ, GPX, Shapefile (.zip) or GeoPackage. The coordinate system is found (degrees, Moroccan
  Lambert, UTM), each line is checked, and the layer is kept for the next conversations (with its earlier versions). Then ask for
  the places near a point, totals by a column, corrections, or an export to GeoJSON, CSV, Excel or KML.
- **Dashboards** (*Create dashboard*): key figures, main chart with periods and comparison, ranking and shares, from
  your numbers or an Excel / CSV file.
- **Administration tools**:
  - *Official letter*: « اكتب رسالة من مصلحة المعلوميات إلى السيد المدير حول … » → a Word letter with the header, the sender and the
    recipient you give, الموضوع / المرجع, the official salutation and closing, signature and copies.
    The model writes only the body.
  - *Organisation chart*: « ارسم الهيكل التنظيمي » → an image of the chart, from the names you give or a file.
  - *Acronyms*: « ما معنى DGCT؟ » (25 acronyms: DGCT, ONEE, ORMVA, ANCFCC, TGR, …).
- **Excel tools**: join two files by an identical column (*Join files*, like VLOOKUP), pivot tables, computed columns (« {الذكور} + {الإناث} », percent, rank),
  compare two versions, clean (spaces, duplicates, merged cells), profile a file, stack all sheets,
  split by a column, filter, merge, group statistics, charts. Every one of them also reads the tables of Word and PDF files.
- **Edit your Office files, formatting kept** (your file in `uploads/` is never changed; the edited copy goes to `resultats/`):
  - *Excel*: change cells or the rows where a column has a value, add / delete rows and columns, rename columns,
    formulas, a total row, sort, colours, bold, number formats, freeze the header, add / delete / rename sheets.
  - *Word*: replace texts, insert or delete paragraphs, add / change / delete table rows and cells.
  - *PowerPoint*: read the slides, add, replace or remove pictures (your files, or free pictures found on the web), replace texts, delete, duplicate (new slide with the same design) and reorder slides.
- **Word, PDF, PowerPoint**: fill a
  template (`{{name}}` or `«name»`), mail merge (one letter per Excel row), merge Word files, pictures and charts inside
  Word reports; PDF merge / split / extract / delete / reorder / rotate / page numbers / watermark / images to PDF;
  conversions (Excel ↔ CSV / JSON / PDF / Word, Word → PDF / text, PowerPoint → PDF, PDF → Word (see below) / text / Excel tables, SVG → PNG…);
  PowerPoint presentations (right-to-left, with pictures, figures, steps, real charts, tables and notes, in the green design below; "in blue", "dark" or one of 27 other styles if you name it; else IDARA picks one for a clear subject such as medicine or AI, and an online model chooses the one that fits), shown slide by slide beside the chat and full screen (*Present*); flowcharts of procedures.

  **A small box above each slide** changes that slide only, its design or its data ("the five biggest services as a pie", "dark background", "add a slide after this one"), with a paperclip for your Excel or picture, and Undo.

- **Scans → board and Excel**: attach a scanned PDF, or a photo of a document (*"put all the tables in Excel"*). Docling finds the texts and the tables, [PaddleOCR-VL 1.8](https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8) reads them on your computer (1.8 GB, downloaded with the first scan; Settings → *Reader of scans*, `/scan` in cmd). Pages and tables become cards on the board of the conversation; what you correct or delete there is what goes into Excel. Tilted pages are straightened, tables are read whole, doubtful figures are looked at twice, totals are added up, and what is still not sure is marked under the table. *Best accuracy* (`/scan best`) reads each table cell by cell, slower; `/scan normal` turns it off.
- **PDF → Word that understands** (*"convert this PDF to Word"*): with [Docling](https://github.com/docling-project/docling), on your computer. Titles, paragraphs and tables are
  put in order (a table cut by two pages is one table again, totals are checked), and the **pictures are understood**: bar, line and pie charts become
  real Word charts with their data (right click → *Edit data*).
  How it reads them: the words printed in the PDF first, then the bars, slices, lines and colours are measured, then **your model looks at the picture too** if it sees pictures
  (like `qwen3.6:35b-a3b`): a figure is kept only when it agrees with what is printed or measured. Figures that are not printed are marked **≈** beside the original picture;
  what is not understood stays the original picture. Maps and schemas get a few words of explanation.
  Optional small model made for charts (IBM Granite Vision, 3.3 GB): `ollama pull hf.co/ibm-granite/granite-vision-4.1-4b-GGUF:Q4_K_M`.
  *"with the same layout"* gives an exact copy of the pages instead.
- **Work more** (the switch under the chat box, `/workmore` in cmd; off by default): for Word, PowerPoint, PDF and videos. IDARA reads all your files, writes
  what each page, slide or scene will say, then makes them one at a time: it takes the data that page needs, writes it, checks every figure against your files,
  reads it again and improves it. At the end it reads the whole, and only then makes the file. It takes several times longer and gives much better documents.
  With a model of your computer, a presentation, and a report on a subject, are always made this way, also with the switch off (write "quick" for a fast draft).
- **Research before writing**: for a subject without a file ("make a PowerPoint about …", "do a research on …") IDARA first reads the web from several sides, writes each fact
  down with its source, searches again for what is missing, and puts the sources on the slides, at the end of the report or under the answer.
- **Board**: a tab beside the chat where files, web pages, notes, claims, questions and decisions are cards joined by links. Ask some of them or all: each
  sentence of the answer has a number that opens the page, slide or row it comes from. **Make** turns the chosen cards into a Word, PowerPoint, PDF, Excel, chart or video;
  the chat fills it ("make a mind map of the water programme"). Opens and saves `.canvas` files. Idea from [Knovum](https://github.com/madebyzan/knovum).

- **Photos** (`edit_picture`): background off or replaced by a colour, identity photo, larger and sharper, crop, resize, light, black and white, on your computer
  ([ISNet](https://github.com/xuebinqin/DIS), Apache-2.0, downloaded the first time; [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN), BSD-3).
- **Files and memory**: search a text inside all the files (Excel cells, Word paragraphs, PDF pages), find, write, edit,
  copy, rename or delete files in the work folder; « تذكر أنني أفضل الأجوبة القصيرة » keeps a note for the next conversations.
- Generated HTML, SVG, PDF and images open in the side panel (*Preview* tab).
- The reasoning depth selector (Low / Medium / High) controls how much the model thinks before answering.
- The settings panel lets you turn the tools off or add your own extra instructions.
- **Themes** (settings panel): *Ember* (fire, the one at the start), *Horizon* (blue sky and stars), *Cobalt*, *Emerald*, *Slate*, *Amber*, each in light (the one at the start) and dark.

## Configuration

Copy `.env.example` to `.env` to change: the model to start with (`ORDO_MODEL`), the API keys, the Ollama address (`OLLAMA_HOST`),
the context size of the local models (`ORDO_NUM_CTX`, default 32768; lower it if the GPU runs out of memory), the work folder
(`ORDO_WORK_DIR`), the port (`PORT`) and the speech model (`ORDO_WHISPER_MODEL` uses a Whisper model for everything, e.g. `Xenova/whisper-small`).

The instructions sent to the model with every request are in `data/system_prompt.md`; the acronyms are in `data/acronyms.csv`.

## Project layout

| Path | What it is |
| --- | --- |
| `server.ts` | Express server: Ollama chat loop with tool calls (streamed to the browser), file downloads, Word export |
| `server/acronyms.ts`, `server/letters.ts` | Acronyms, official letters |
| `server/files.ts` | Excel / CSV / Word / PDF tools and the Word (.docx) writer |
| `server/excelTools.ts` | Join, pivot, computed columns, compare, clean, describe, stack sheets |
| `server/smartWord.ts`, `server/pdfFigures.ts`, `data/docling/figures.py` | PDF → Word that understands charts and tables |
| `cli/arabic.mjs` | Arabic in reading order in the window of cmd (Windows draws it backwards) |
| `server/tables.ts` | Tables of Word and PDF files used as Excel data |
| `server/workMore.ts` | Work more: the plan, then each page written, checked and improved alone, then the file |
| `server/research.ts` | The research before a document or an answer on a subject: searches, facts with their sources |
| `server/board.ts`, `boardApi.ts` | The Board: cards, layout, previews, answers with their sources, the `board` tool |
| `server/editPicture.ts` | Work on photos |
| `server/docTools.ts` | Word editing / templates / mail merge, PDF tools, conversions, PowerPoint, diagrams, file tools, memory |
| `server/officeEdit.ts` | Edit existing Excel (exceljs) and PowerPoint files keeping their formatting |
| `server/pictures.ts` | Pictures for slides and documents: files, web addresses, free pictures of Wikimedia Commons; their place on a slide |
| `server/reader.ts` | Reads documents in a separate process, so that a damaged or gigantic file cannot stop IDARA |
| `server/search.ts` | Search inside files before reading them (Word, Excel, PDF, PowerPoint, text), and what a file holds |
| `server/tableShape.ts` | What a table means (list, form, one person per column, cards): each value stays with its name and its person |
| `server/docling.ts`, `data/docling/` | Docling (MIT): installed the first time a PDF is used, reads layout, tables, pictures and scans on the computer |
| `server/doclingCard.ts` | Docling on an NVIDIA card: PyTorch (BSD) and ONNX Runtime (MIT) for CUDA 13, downloaded when asked, in a folder beside Docling |
| `server/scan.ts`, `server/scanBoard.ts` | Scans: PaddleOCR-VL 1.8 reads the pieces found by Docling, with llama.cpp; the cards on the board, and the tables for Excel |
| `server/pdfWord.ts` | PDF → Word with the same layout |
| `server/pdfText.ts` | Text and tables of PDF files, by the place of the words |
| `server/docxText.ts` | Text and tables of Word files, fast also on very long ones |
| `server/transcribe.ts`, `server/darija.ts` | Local speech to text for voice notes and audio / video files: fihrIA-ASR (and Voxtral when asked) with llama.cpp in `bin/llama` (added by the release build, or `ORDO_LLAMA_SERVER`); Whisper large-v3 where it is missing |
| `server/translateDoc.ts` | The last Word document in another language, piece by piece, each piece compared with the original |
| `server/talk.ts` | A long recording read once, part by part; its notes serve every later request |
| `server/proof.ts` | The language of a whole Word file corrected, its layout kept |
| `server/speakers.ts` | The names of the persons of a recording, from what is said in it; requests that ask only for the text |
| `server/gpu.ts` | The graphics card for the speech models: found, tried once, used when its memory is free (`ORDO_SPEECH_GPU=off` never uses it) |
| `server/audio.ts`, `data/python/voice.*`, `data/voices` | Sound files: transcripts and subtitles, changes with ffmpeg, the voices of Pocket TTS and VoxCPM2 |
| `server/spelling.ts`, `data/spelling/`, `src/components/studio/Checked.tsx` | Arabic words that look wrong in a table, their suggestions, and the choice of the user |
| `server/excelLook.ts` | The look of the Excel files, the notes on doubtful cells |
| `server/shopAsk.ts`, `server/shops.ts` | Shopping and "search 10 websites": what is asked, then each site opened, its products and their pages |
| `server/columns.ts` | The columns of a scanned table checked by what they hold: dates, card and telephone numbers, row numbers, totals |
| `server/netSearch.ts` | The web search made for models (Parallel, free, no key; can be switched off), and the products with prices in its texts |
| `server/webKnow.ts` | What a website really has (its addresses), and when IDARA must look further before it answers |
| `server/undo.ts` | "Undo" in the window: the results of the last request |
| `server/archive.ts`, `server/compress.ts` | Archives with 7-Zip (and WinRAR to make a .rar); smaller PDF, pictures and Office files |
| `server/ffmpegTool.ts` | Any ffmpeg command on the files of the user: checked, run without a shell in a folder of its own |
| `server/hyperframes.ts`, `data/hyperframes/` | Films from an HTML page, for the online models; the list of its packages with their checksums |
| `server/automate.ts`, `server/localBrowser.ts` | Playwright scripts in the closed box of *Run code*, on the Edge or Chrome of the computer; the questions before something is sent |
| `server/render.ts` | SVG/HTML → PNG/PDF with the desktop app's built-in browser |
| `data/sound/` | Music of the videos: a loop of 5 bars and its ending (AAC, 90 beats a minute), and the strength of its low notes |
| `viewer/video.ts`, `viewer/videoData.ts` | Source of the video renderer; the figures template |
| `server/extras.ts` | Read aloud, compare documents, scheduled requests |
| `server/gis.ts`, `server/gisRead.ts` | Map data of the user: reading the formats, checks, saved layers, questions, changes |
| `server/context.ts` | Every request fits in the context of the model: what matters least is shortened first |
| `server/pptxView.ts` | Draws a PowerPoint file as slides in HTML, for the side panel and the PDF |
| `server/slideEdit.ts`, `server/slideBox.ts` | Change one slide of a PowerPoint file (tool `edit_slide`), and the box above each slide |
| `server/slides.ts`, `data/design/` | Design of the PowerPoint presentations; the styles (`scripts/build-styles.py`) |
| `server/news.ts`, `server/newsVideo.ts`, `server/newsSame.ts`, `data/news/` | News search, newspaper PDF, news video, duplicates; list of sites, classifier (from Delon) |
| `server/browser.ts`, `server/webRead.ts`, `server/siteSearch.ts`, `server/webSites.ts` | Browser control and web data; reading pages; the deep search inside a site; YouTube and live information |
| `server/video.ts`, `server/videoTemplates.ts`, `viewer/video.ts` | Video scenes, the templates and how one is chosen, and the page that draws and encodes the video |
| `server/splitAsk.ts` | "Split this Excel by service": understood and done without the model |
| `server/control.ts`, `server/apps.ts`, `server/services.ts`, `data/apps/` | Other programs and online services: the list, how each one is driven, the connections (MCP) and their keys |
| `server/room.ts` | How much of the data a model is given: limits for the local ones, everything for the others |
| `server/toolbox.ts` | What an online model is sent: the tools of the request, the others when it fetches them, long results in parts |
| `server/kept.ts`, `server/apiWork.ts` | Online models: the conversation kept whole, the check before the answer |
| `server/view.ts` | Pictures of slides, pages and drawings, for a model that sees |
| `src/components/brand/`, `scripts/build-logo.mjs` | The look: the ball, the fire, the words; the logo and the icon |
| `server/tools.ts` | Tool declarations given to the model and the dispatcher |
| `server/prompt.ts` | System prompt = `data/system_prompt.md` + agent instructions |
| `src/` | React interface (chat, tool trace, File Studio: spreadsheet, chart and document editors) |
| `data/` | `system_prompt.md`, `acronyms.csv`, fonts, music, news sites, design of the presentations |
| `server/models.ts`, `server/providers.ts`, `server/keys.ts` | The models of Ollama; Claude, ChatGPT and Grok through their API; the keys |
| `scripts/setup-core.mjs` | Finds and starts Ollama |
| `electron/` | Desktop app: frameless window, starts the server inside the app; `engine.mjs` = the same without a window, for the terminal |
| `cli/`, `server/folder.ts` | `idara` in a terminal: the conversation, the Windows command; the tools of the folder, the questions and the undo |
| `build-res/` | App icon; `.github/workflows/build-exe.yml` builds the Windows exe |
| `travail/` | Work folder: `uploads/` (your files) and `resultats/` (generated files) |

## Troubleshooting

- **"Ollama is not reachable"**: start the Ollama app (or `ollama serve`).
- **"Choose a model first"**, **"The model … is not installed"**: see [Choose the model](#choose-the-model).
- **"The API key was refused"**, **"there is no credit left"**: check the key and the balance on the page of the provider.
- **Slow or out of memory**: set `ORDO_NUM_CTX=16384` in `.env`, and choose *Low* reasoning.
- **Arabic PDF export**: PDFs with Arabic open the browser's print dialog; choose *Save as PDF*. Word export (.docx) is
  generated directly.

## Thanks

- [CLI-Anything](https://github.com/HKUDS/CLI-Anything) (Apache-2.0): the programs driven by command. [goose](https://github.com/aaif-goose/goose) (Apache-2.0) and
  [Awesome Agent-Native Services](https://github.com/haoruilee/awesome-agent-native-services) (CC0): the services. Details in `data/apps/SOURCES.txt`.
- [ppt-agent-skill](https://github.com/Akxan/ppt-agent-skill) (MIT, © 2025 sunbigfly): the styles of the presentations and their method (`data/design/LICENSE-ppt-agent-skill.txt`).
- [Agent S](https://github.com/simular-ai/agent-s) (Apache-2.0, Simular): the script that works in the window of a program (`data/apps/pc.ps1`), adapted for IDARA.
- [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) (code MIT; model and voices by Kyutai, [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)): the voices that read aloud.
- [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) (Apache-2.0, OpenBMB), as converted by [ggml-org](https://huggingface.co/ggml-org/VoxCPM2-GGUF): the voices that read Arabic. The clips in `data/voices` were made with it.
- [Voxtral Mini 4B Realtime](https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-2602) and its [Arabic version](https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-Arabic) (Apache-2.0, Mistral AI), as converted by [ggml-org](https://huggingface.co/ggml-org/Voxtral-Mini-4B-Realtime-2602-GGUF) and [mradermacher](https://huggingface.co/mradermacher/Voxtral-Mini-4B-Realtime-Arabic-GGUF): what is said in recordings, when asked for.
- [PaddleOCR-VL 1.8](https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8-GGUF) (Apache-2.0, PaddlePaddle): the reader of scans, downloaded from their page.
- [Whisper large-v3](https://huggingface.co/openai/whisper-large-v3) (Apache-2.0, OpenAI), as [converted by onnx-community](https://huggingface.co/onnx-community/whisper-large-v3-ONNX): the same, when IDARA is started from its source without llama.cpp.
- [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache-2.0), with the segmentation model of [pyannote](https://github.com/pyannote/pyannote-audio) (MIT) and a voice print of [WeSpeaker](https://github.com/wenet-e2e/wespeaker) ([CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)): who speaks in recordings.
- [FFmpeg](https://ffmpeg.org) (GPL), downloaded as a separate program from [imageio-ffmpeg](https://github.com/imageio/imageio-ffmpeg): reads and changes sounds and videos.
- [7-Zip](https://www.7-zip.org) (GNU LGPL 2.1 with the unRAR restriction, © Igor Pavlov; RAR code © Alexander Roshal), as compiled in [7z-wasm](https://github.com/use-strict/7z-wasm): opens and makes archives. Its RAR code may not be used to develop a RAR (WinRAR) compatible archiver.
- [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0, HeyGen), downloaded from npm with the first film: makes a video from a page, with the ffprobe of FFmpeg (GPL), a separate program from [ffprobe-installer](https://www.npmjs.com/package/@ffprobe-installer/ffprobe). It brings [GSAP](https://gsap.com) (its own standard licence, free to use).
- [ar-corrector](https://pypi.org/project/ar-corrector/) (MIT, © 2021 Bassel Kassem): its list of Arabic words and its way to look for near words (`data/spelling/LICENSE-ar-corrector.txt`).
- [GeoNames](https://www.geonames.org) (CC BY 4.0): the Arabic names of the places of Morocco, for the spelling check (`data/spelling/SOURCE-ma.txt`).
- [Playwright](https://github.com/microsoft/playwright) (Apache-2.0, Microsoft): the automation of websites.
