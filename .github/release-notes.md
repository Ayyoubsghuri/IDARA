## New in {{VERSION}}

- **Arabic PDFs look professional**: IBM Plex Sans Arabic instead of Tahoma, clear titles, more air between the lines, clean tables and page numbers when printed from the window.
- **A report on a recording tells what was said in it, whatever the model writes.** Each page is compared with the notes of the recording: general talk that nobody said goes out, and what the model forgot is put back as it was noted.
- **No commands in the text.** A model that writes `write_page: {…}` in its page no longer leaves it in the document; points and parts run together in one block are put on their own lines, and a title is not written twice.
- **Pictures show in the side panel and in the printed PDF**, also when their name has spaces or Arabic words. A picture that does not exist leaves no trace.
- **Clearer while it reads a recording**: "part 3 of 19, from minute 16 of the recording" instead of "3/19 · 16:23".
- **Telling the voices apart is about 5 times quicker** on a recording longer than 5 minutes.
- **Transcribing on the graphics card keeps what is really quicker.** ORDO hears one piece at a time, then tries two, three, four, and measures: one more is kept only when the recording goes at least 15 % quicker and the card stays near 80 %. Before, it filled the card without looking whether that helped.
- While it transcribes, the chat shows the speed ("14×" = 14 minutes of recording in one minute) and how many pieces it hears at once.
- **Each conversation has its own board**: open another conversation and its board comes with it. A new conversation starts with an empty one, and what you put there before the first message stays with it.
- **The model works on the board of its conversation only**, unless you name another board.
- **A recording used in two conversations has its cards in both**: changes in one stay in that one. A new conversation starts from your last corrections and removals.
- **Your boards from before are kept**: choose them in the menu at the top of the board.
- **A long recording is read once, all of it, and remembered.** ORDO cuts it into parts small enough for the model to read each one whole, writes down who said what with the time, looks for figures that were missed, then puts everything together by subject. The notes are kept on your computer: a second report, a list or a question starts from them and goes back to the words said at that moment, instead of the first minutes. Stopped in the middle, it goes on from there.
- **The notes of a recording are on a board**: one card for each subject, with its time, and the whole text beside them. Correct a card, and ORDO uses your correction in every later answer and document. Delete a card, and the model no longer gets that subject: neither the notes nor the words that were said, in the chat, in documents and on the board. Ctrl+Z gives it back.
- **No more empty reports.** When nothing could be read in the file, or it cannot be found, ORDO says so and makes no document. Before, it filled the pages with general talk.
- **A report on a recording tells what was said**: subject by subject to the end of the recording, who asked, who answered, with the figures and the texts of law. No recommendations unless you ask, and nothing supposed ("likely", "typically"): such a sentence is written again or taken out.
- Lines are no longer cut after "Bill No." or "art.".
- **A document made from a recording holds the whole recording.** "Make a point list in Word from the transcript" used only its first minutes; now the whole text is read, part by part.
- **"A point list" gives points**: each thing with what it is, in simple words, and no chapters around it.
- **"In Arabic" after a Word document translates that document, all of it** (or in French, in English), with its tables and pictures. Each part is compared with the original: missing lines or figures are done again. Before, a new and shorter document was written.
- **A recording is listened to once.** Every later request uses what was written, whatever it asks for. It is heard again only when you ask who speaks for the first time, or when you want it.
- **"Transcribe this and make a report in Arabic"** takes the same way in every wording: the report is made from the whole recording (« قاد تقرير », "rapport", "PV" too).
- The card of a recording with a long name stays inside the chat.
- **"Transcribe this and add who talks" gives the whole recording.** ORDO used to show a model of this computer the beginning only; it copied it, changed words and offered to "continue", although everything was already written. Now ORDO gives the text itself, word for word, says until which minute it goes, and puts all of it in a file (Word when you ask for Word).
- **The names of the persons, in the whole text.** They come from what is said in the recording ("the floor is for …", "thank you, Mr …"), looked for through all of it. A name that nobody says is never written: that voice keeps its number. Say "voice 3 is …" and it is written everywhere.
- **Transcriptions and the Arabic voice use the graphics card** (NVIDIA, AMD or Intel) when it can, instead of the processor. The first time, ORDO tries the card on a clip whose words it knows: it is used only when the words are right and it is quicker. When its memory is taken by the chat model, or when it stops in the middle, the processor goes on from there and nothing is lost. The memory is given back to the chat model as soon as the work is done. Recordings under a minute stay on the processor.
- ORDO says which one it uses, and why. To turn the card off or on: Customize workspace → *Documents and sound*, or `/gpu off` and `/gpu on` in cmd.
- **"Transcribe this and add who talks" works on an attached recording**: the voices are told apart while it is transcribed, in one go. Before, it was written without them, and hearing them meant doing the whole recording again. Each voice has a number; it gets a name only when the recording says it, never a guess. A name is then written in the whole text at once, in Word too.
- **One line of progress**, not one for each percent.
- **Deep search inside one website**: "search inside this site for…", "cherche dans le site…", "قلب داخل الموقع على…". ORDO uses the site's own search box and its map, opens the pages that fit, goes back, follows their links several levels down and through the "next" pages, until it finds or reaches a limit (25 pages, more if you ask). It answers with the page and the way to it, lists the PDF and Office files found, and leaves the best page open. It keeps to what the site asks of robots, and stops when the site says it is too much.
- **YouTube is searched to the end, by what you ask**: "a song by The Weeknd with *less* in it" reads all the pages of the results (about 140 videos, not the first ten) and finds Timeless, Heartless and Less Than Zero. "Another song" is never one already played, and other versions of the same song count as the same one.
- **ORDO goes inside before it answers**: a page is seen whole, down to the part that loads while one scrolls, and what speaks of your request further down is read too; a web search opens more pages, follows their links about your question, and keeps the ones that answer best.
- **No more "I am now playing it" when nothing was done**: ORDO checks that a tool really ran, and does it if not.
- **Audio and video files up to 200 MB** (100 before). A big one is copied once into ORDO's folder, no longer sent again with each message.
- **Transcripts no longer stall** on a computer with 4 cores or less while the window is open: one core stays free.
- **Arabic is read by an Arabic voice**: an Arabic letter could be given to a French or English voice, which said nonsense. Now the text itself decides, and ORDO has its own natural Arabic voice (VoxCPM2), a man or a woman ("with a woman's voice"): 3.6 GB downloaded the first time, 8 GB of memory. Numbers, amounts and dates are read in words. It takes its time: without a graphics card, about four minutes for one minute of speech. Arabic videos have this voice too.
- **"Read this letter for me" is read aloud**: ORDO summed it up. The same for "lis-moi la lettre", "lis à voix haute", "fais un MP3 de ce texte" and "اقرأ لي". With another request in the same sentence ("read it for me and find the total"), it works on the document as before.
- **Recordings in French, Arabic and Darija, in the same file too**: each sentence is written in the language it is said in, and ORDO tells which languages it heard. Before, it chose one language for the whole recording.
- **Much faster**: one hour of sound takes about a quarter of an hour on a computer with 4 cores, without a graphics card. Recordings now use fihrIA, the model of the voice notes (nothing more to download); ask for Voxtral by name if you want it, it is about ten times slower.
- **The shortcuts follow the theme**: the ORDO icon on the desktop and in the Start menu takes the colour of the theme too, when you change it and at each start. A shortcut with an icon that you chose yourself stays as it is; one pinned on the taskbar can keep its old picture until Windows draws it again.
- **Longer and better videos**: ask for "a 5 minute video about …" (up to 15 minutes) or a detailed one. ORDO reads the web, plans the film scene by scene, writes each scene with its facts, puts real photos, and a natural voice tells the story over the music. Subtitles are in the video and in a file beside it; the sources are at the end. "Without a voice" and "without music" work too. In Arabic the voice is the one of Windows, if it is installed.
- **Who says what**: "transcribe this meeting and tell me who speaks" writes the name of the speaker (Speaker 1, Speaker 2…) before each line. A tool of about 140 MB, installed the first time.
- **Transcribe your recordings: Arabic, French, English** (Spanish too): attach an audio or a video file, or type `ordo "transcribe meeting.mp3"` in cmd. They are written on your computer, offline after the first download; Darija still goes to the model made for it. You get the text with its times, and on request a Word file or subtitles (`srt`, `vtt`). Recordings up to 100 MB in the window, and up to six hours long. The **+** button now shows sound and video files.
- **Change a sound**: cut, remove a part, split, join, put music under a voice, convert, louder, faster, less noise, without silences, or take the sound out of a video. The first file is never changed.
- **Natural voices (Pocket TTS)**: "read this aloud", "make an MP3 of this text", in French, English, Spanish, German, Italian, Portuguese and Dutch, on your computer. Installed the first time you ask (about 250 MB, plus the voice).
- **Installs also under an Arabic user name**: what ORDO downloads by itself (Python, Docling, ffmpeg) can be unpacked in a folder with Arabic letters.
- **The theme changes the opening screen and the icon too**: all six colours, in the window and the taskbar.
- **Auto-yes in cmd (`/yes`)**: ORDO runs the safe steps by itself — seeing which windows are open, opening a program, typing, searching — and only stops to ask before something that deletes, sends, pays, or runs a risky command. Turn it on with `/yes` (remembered), or start with `ordo --auto`; `/yes` again to stop.
- **Word reports look cleaner**: the title and headings now keep their own style, so Word no longer swaps in its pale blue headings; a modern body font (Calibri; Arial for Arabic), steadier sizes and spacing. Arabic stays right-to-left.
- **Slides: no word cut in two in a table**, a line chart only for years and dates (cars, phosphates and planes side by side are bars), no chart where two bars have the same name, and full stops between the sentences of a conclusion.
- **Programs of Windows**: when the model clicks before it has read the window, it now gets the window to go on with, not an error.
- **"Open calculator and compute 125 * 48" opens Calculator** (terminal, Windows): a model of your computer now gets the tool for the windows of programs as soon as you name one (Calculator, Notepad, Paint, Word, Excel, a browser…) or ask which windows are open. Before, it only gave the answer. Keys such as `125*48=` work on every keyboard.
- **The 27 designs of presentations are now for the models of your computer too**: name one ("in bauhaus style") or let ORDO choose it from a clear subject (medicine, artificial intelligence, children, food, architecture…). All other subjects keep the green design.
- **"Make a PowerPoint about …" is now researched first**: ORDO reads the web from several sides (the plan and its dates, each main part with its figures, the same figures year by year, the money, what is late or criticised), writes each fact down with its source, searches again for what is missing, and only then plans the slides. Before, it did one search and wrote three words on each slide.
- **A model of your computer makes a presentation slide by slide without the "Work more" switch**, and a Word or PDF report on a subject too: each slide is written alone, checked against what was read, and written again when it is thin. It takes longer; write "quick" in the request for a fast draft.
- **Slides of different forms**: large figures, charts, a timeline, two things face to face, a table of targets, a real photo. A plan with only slides of text is made again.
- **Sources**: at the foot of each slide, and all of them on the last slide or at the end of the report. A figure that no page read has is taken out.
- **Photos fill their place**, and the cover has one. Their authors are in the notes. The timeline uses the whole page.
- **"Do a research on …"** in the chat gives a long answer with its sources, not the result of one search.
- **Word and PDF reports have a look**: a title with its rule, coloured headings, clear tables, page numbers in long documents, and real links (before, they were printed as `[site](https://…)`). Letters stay bare. A table turned into PDF no longer has the file name on top.
- **No more commands shown to you** (`browser_do` with `{"do":"pause"}`): ORDO says what is playing, and you say "pause", "louder", "volume 50", "skip 30 seconds" or "full screen".
- **Small requests are done at once** with a model of your computer ("full screen, and after 10 seconds play the other song"): the model still decides and uses its tools, but without a plan, a reviewer and minutes of thinking around it. It does only what you asked, and says it once. Full screen stays when the video changes.
- **The plan and the review of a local model no longer think for minutes**: they are short forms, filled in at once. With "Work more" they still think.
- Claude, ChatGPT and Grok get the same rule, and are told when a document on a subject was made after too few pages read.
- "19.8 million", "$20 billion", "5.5 GW" are shown whole as large figures.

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
