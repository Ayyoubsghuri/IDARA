# What changed in each version of IDARA (ORDO before 1.47)

## 1.73.0

- Hard searches on the web: a local model that searches again and again without finding anything new is told so, takes another way, and answers in the end with what it found and what it did not.
- Excel: IDARA sees the colours of the cells. "Add up the green rows" and "which ones are yellow?" work. Colours that come from a rule of Excel (conditional formatting) are not seen yet.
- With thinking on, a local model works out a figure from code, or the answer to a question about a file, once more from zero before you see it. This takes the place of the review that only looked at the answer. It finds some mistakes, not all. Nothing changes for the small window and for short requests.
- `idara gaia`: after 12 of the 15 minutes the model gives its best answer, where it gave none before. Pages about the test itself are left out of its web searches, so the score is its own work. Start with `idara gaia again`.

## 1.72.0

- Drawing in Paint is done in a new way. The AI chooses the parts (walls, roof, door, sun), their size and their colour, and says what stands on what; IDARA counts the places, so the roof sits on the walls and the door on the ground. Before, the AI had to give single lines by their place, and the drawing fell apart.
- "Make the roof blue", "add a tree": changes the drawing that is there.
- A chart is no longer put in Paint when a drawing was asked for.
- The drawing is looked at on the sheet before IDARA says that it is there. Ctrl+Z in Paint brings back what was on it.

## 1.71.1

- "Draw a house" in Paint: the sheet is looked at after drawing. When nothing is on it, IDARA draws again, and if it still does not work it says so. Before, it could say "I have drawn a house" over an empty sheet.
- It finds the white sheet of Paint by itself, and its lines go to the right places.
- Charts in what is open: say "add a chart of these figures" over a Word document or a PowerPoint presentation, or "put a chart in Paint". The bars are drawn to scale, from the figures you give or that are in the document.
- "I have clicked", "I have filled in the form": said without a step that did it, this is checked in the window first.

## 1.71.0

- Chess: it no longer waits for the other side when the other side has played already. A piece that was still sliding was taken for one that stands, and the game was followed wrongly from there. Now a move counts when its two squares are lit or the piece stands still, and a move that was read wrongly is put right.
- The browser helper does more: go back, load again, go to another tab ("go back to the YouTube tab"), close a tab (asked first), play, pause, skip 30 seconds, go to 1:30, faster, louder. It fills a whole form in one go, chooses from lists that a page draws itself, and waits for a button that comes late. It updates by itself.
- PowerPoint: with a presentation open, say "make this title bigger" or "add a slide after this one". It is done in PowerPoint itself. A copy is kept before the first change, and deleting is asked.
- Files: with a folder open, say "rename these", "put the PDFs in one folder" or "sort my downloads". It knows which folder is open and what is selected. Nothing is written over, "undo" takes it back, and what is deleted is asked first and goes to the recycle bin.
- Settings of Windows, without opening them: volume, light of the screen, Bluetooth, Wi-Fi, dark mode, background, when the screen goes dark, battery. For the others it opens the right page.
- Outlook (the classic one of Office): "find the mail from Sara and answer it". The answer is written in Outlook; it is sent only after you saw the words and said Yes. Also the calendar. The new Outlook lets no program in.

## 1.70.2

- Told to do something in the small window, IDARA does it. When the model only suggests it ("Would you like me to …?"), it is sent back to do it, and after the work it offers nothing more. A question stays when it cannot know something without you, and Yes or No before it sends, posts, deletes or pays.
- Pages open in the browser that has the browser helper, also when Windows has another one as the usual browser, and also when that browser was closed. Say "in Edge" or "in Firefox" for another one.

## 1.70.1

- "Open the comment section and write …" is done in the page on your screen. Before, every "open …" was taken for a program or a site, the page was not looked at, and the answer was "I do not have access". The same for "open the first video", "open the description", "open the menu". "Write a comment nice video" no longer starts to make a video.
- Before a comment or a reply is put on a page, you see its words and say Yes or No.
- When a model says that it has no access to the page, it is told that it has, and does the work.
- The small window: after an answer there is a button to write again, or you only start to type.
- A new style, Island: the same line as a small pill that floats just below the top of the screen. In the settings.

## 1.70.0 (2027-01-01)

- The small window is a notch now: one thin black line at the top of the screen, no taller than the tabs of a browser. When it waits, only its face is there; click it or press the key to write. It shows one thing at a time: what you write, what it does, the answer, or Yes and No. A long answer opens when you click it, and the other buttons are in one small menu. Glass and all black are still there, in the menu and in the settings.
- "دير weekend starboy" plays the song.

## 1.69.0 (2027-01-01)

- A browser helper for Chrome and Edge (Settings, "Browser helper"): a small extension that you add once. With it IDARA looks through the whole page, also what loads while scrolling, brings what you asked for on the screen, and clicks and writes in the right place. It speaks only with IDARA on your computer, and never reads passwords or card numbers.
- Chess from the large window too: write "play chess" there, and IDARA plays on the board that is open on your screen. Come back to the window of IDARA and the game waits; go back to the board and it goes on.
- Chess is much stronger: a new engine finds the moves, and the AI now chooses only between moves that are equally good.

## 1.68.0 (2027-01-01)

- Voice conversation in the small window too: press the microphone, say what to do, and hear the answer. Closing the small window closes the microphone.
- The small window can be all black instead of glass: the "Black" button in it, or in the settings.

## 1.67.1 (2026-12-31)

- Voice conversation talks back: a new quick voice for Arabic, French, English and more. It is fetched once (400 MB) when you open the conversation, then works without the internet.
- When you speak Darija, it answers in standard Arabic.
- It hears you with a noisy or a weak microphone. "Send now" sends what you said at once, and you can choose another microphone when it hears nothing.
- The screen says what it is doing, and why when the sound does not come.

## 1.67.0 (2026-12-31)

- A new menu beside the +: Chat, Goal, Run overnight, Voice conversation.
- Goal: write a list, one thing on each line. IDARA works and checks until all of it is met, or says what is not.
- Run overnight: one long task with a time limit, and a token budget for an online model. Nobody is asked: what deletes, sends or closes something is left and listed under "Needs you". The computer stays awake.
- Voice conversation (Ctrl+Shift+J): speak, hear the reply, speak again. The sound of your voice stays on the computer; an online model gets only the words.
- `idara gaia` in cmd: the public GAIA test, 53 questions with one right answer, on your own model, with the score at the end. Stop it when you want, it goes on from there.
- When a small model writes a broken tool call, it fills in a strict form of that tool, instead of failing.
- A new Excel keeps the name it was given: some models lost it, and each file was written over the one before.

## 1.66.3 (2026-12-31)

- Long work is faster: old windows and pages are put away several at once, not at each step, so the AI reads much less again.
- Several web searches asked for together now run at the same time, not one after another.

## 1.66.2 (2026-12-31)

- Chess: when the other side has played and IDARA does not recognise the move, it takes the board as it stands after a few seconds and goes on. Before, it kept waiting.
- Chess is much faster: at each move the AI gets one short question, not the whole conversation again. It still chooses each move itself.
- A new chess calculator: it thinks 0.3 seconds in place of 1.5, and plays better.
- Chess: it says "They played. Choosing my move…" while the model thinks.

## 1.66.1 (2026-12-31)

- When you close IDARA, the model leaves the memory and the graphics card. An Ollama that IDARA started is closed too.
- When little memory is left, the model leaves after 5 minutes without a question, not 30.
- Settings, under the engine: a "Free memory" button.

## 1.66.0 (2026-12-31)

- Several Excel files at once: every step works in any open file. New: put many files or sheets into one table, compare two tables (the differences can be coloured), open a file by its name, put the files side by side, save or close when you ask.
- Word from the small window: IDARA works in the open document itself: write, correct, shorten, translate, headings and lists, tables, comments, the look.
- Several Word files at once: copy a part from one into another, change a word in all of them, join them into one, compare two.
- A copy of every file is kept before it is changed. In Word one Ctrl+Z takes everything back.

## 1.65.6 (2026-12-31)

- Two Excel files side by side: IDARA now sees inside both and knows which one is on the left and which on the right.
- "Copy the price column into the other Excel so that each city has its own price": done in one step, also when the other file has a sheet for each city. Names without a value are told.
- "I mean the other file": it goes on with your request, corrected, and no longer asks for column names that are in the open files.
- When it cannot do something in Excel it says why, not "the model gave no steps".

## 1.65.5 (2026-12-31)

- Chess: a king in check no longer confuses IDARA. The red light that sites put behind the king made it lose the game in the middle.
- Chess: IDARA now recognises the pieces themselves from the picture. It takes up a game at any point, also after you stopped it: say "play chess" and it goes on with the same game.
- Chess: during a game it clicks nothing beside the board: no hint, no take back, no resign, no new game. Only a pop-up over the board is closed.

## 1.65.4 (2026-12-31)

- Chess goes on after "Play": IDARA finds the board again when the page changes its title, starts to play, and does not stop before the game is over. It no longer opens the site a second time.
- The orange light around the small window while it works is gone: a quiet strip instead.
- Glass for the main window: what is behind IDARA shines through, blurred. Settings, Appearance, "Glass". It works with every theme, light and dark, and is off until you turn it on. It needs Windows 11, version 22H2 or later.

## 1.65.3 (2026-12-31)

- Excel in the small window is much faster: IDARA keeps its connection to Excel open instead of starting it again for each look and each step.
- "Copy this to another sheet" is one step in the open workbook. A new Excel file is made only when you ask for a new file.
- No second check when Excel has already done each thing you asked for.
- A timer under each answer shows where the seconds went: the AI, Excel, Windows, or waiting for you.
- The first request is quicker: IDARA gets ready when the small window opens.
- "Use selected text" goes back to the program you were in, also when the big window of IDARA is open.

## 1.65.2 (2026-12-30)

- New look of the small window: clear glass that blurs what is behind it. At the top of the screen it is one notch that grows open, like on an iPhone.
- Chess in the small window: "play chess". IDARA sees the board on the screen, the AI chooses each move and IDARA moves the pieces, until the game is over. Only against the computer: help in an online game against a person is cheating, so it says no.
- The small window stays small: short answers, a few lines at most, with "Show all" for the rest. While it works, the strip says in a few words what it is doing.
- Yes or No in simple words, on the computer and on the phone: what IDARA wants to do, where, what you asked, and that nothing is done if you say No.
- Drag and drop is about three times faster.
- Several things in one drag: "put these three files in the folder Bills".
- Drawing with the mouse: lines, rectangles and circles, for example in Paint.

## 1.65.1 (2026-12-29)

- Faster in the small window: IDARA keeps its connection to Windows open instead of starting it again for each click.
- After a click it waits until the window has really changed, and goes on at once. Opening a program: it goes on as soon as the window is there.
- The AI gets a shorter list of what is in the window, and can wait for a text ("until the results are there").
- The model stays ready for 30 minutes after your last question instead of 5.
- Automations: after a task in a window that worked, say "save this as automation morning". Later "run morning" does it again without the AI, only for that exact name. If something in the window is different, it stops and the AI goes on. Sending and deleting are still asked.
- It reads the words and buttons of a window directly from Windows. A picture is only taken when that is not enough (a chart, a photo, a colour), and it is smaller.
- The small window no longer takes the text you selected by itself. Press "Use selected text" when you want it.
- The small window can be at the top of the screen: press "Top of screen", or drag IDARA there. "Stay in front": it stays above the other windows, or not.
- While IDARA works, the small window shrinks to a lit strip at the edge of the screen, with Stop and New. When it is done, the window is back with the answer.
- Excel: add a sheet, copy a table from sheet to sheet, or from one workbook to another. With the workbook open in Excel (small window), or as files.
- Mail: Settings, Mail, connect your mailbox (Gmail: an app password). Then "what is new in my mail?", "find the message from Sara", "answer her", "move the bills to Bills". It always asks before it sends or deletes.
- Requests at other rhythms: "every 30 minutes", "the first Monday of each month", or a cron line. IDARA can also propose to look again later by itself ("tell me when the price goes down"): it asks you first.
- Find by meaning (Settings, off until you install its small model): when your words are not written in your files, it finds the passages that say the same thing, also in another language.

## 1.65.0 (2026-12-29)

- Drag and drop in the small window: "drag this card to Done", "move the slider to 80". The AI holds the mouse button, moves and lets go.
- Hover: the AI can hold the mouse over a menu that only opens that way, then click in it.
- Pictures IDARA takes to look at a window are deleted as soon as it has seen them. "Take a screenshot" still gives you the file.
- Dropping something in the recycle bin or on a "send" button asks you first.

## 1.64.3 (2026-12-28)

- The AI is told when it repeats a step that changes nothing, and tries another way. Old screens are taken out of its memory.
- "Open WhatsApp, click on …, write … and send it" no longer ends with "I did not find where to write": the AI does all the steps.
- "Try again", "continue", "you didn't do anything" in the small window: IDARA looks at the screen first and goes on from where it is, instead of opening everything again.
- WhatsApp and other pages in the browser: the AI now sees the whole page (long lists of chats, the box to write in) and can click a name in a list.
- After writing in a page, IDARA looks whether the text is really in the box. If not, it tries again, and never says "sent" for a text that is not there.

## 1.64.2 (2026-12-28)

- "Do the same for …" works: IDARA keeps the tools and the file of your request before. When the model only says "I will read the file", it is told to do it.
- No more "The file was NOT made" when you did not ask for a file.

## 1.64.1 (2026-12-28)

- Small window: "open an English test and answer it" is done: IDARA opens a free practice quiz in your browser, answers it and says the score. Before, the model took it for an exam and refused.

## 1.64.0 (2026-12-28)

- **Small window: the work is checked on the screen before IDARA says it is done.** It reads the window again, compares it with what you asked, and goes on with what is missing. What it cannot finish is said, never told as done.
- Excel: when you ask for several things at once, the sheet is looked at again and the forgotten ones are done.
- IDARA now sees which boxes and answers are ticked.
- "Send this to … on WhatsApp" is done: IDARA finds the person, writes the message, and asks you once before it goes out.

## 1.63.0 (2026-12-28)

- **Choose what runs your local models: Ollama or llama.cpp.** Settings, AI models (in cmd: `/engine`). Ollama stays the default. llama.cpp comes with IDARA and uses the models you already have in Ollama, so nothing is downloaded again.
- **Test speed** gives both the same work with your model and shows which one is faster on your computer.
- The small window steps aside while IDARA clicks, scrolls, types or takes a picture behind it, then comes back. Scrolling now always moves the page, even when your mouse is over the small window.
- The conversation takes half the memory, so more of the model fits on your graphics card: with llama.cpp, and with Ollama when IDARA starts it.
- Excel: "colour the rows that have …" now colours the whole rows, and finds the word in your request when the model forgets it.
- Small window: "open YouTube, play … and put it full screen" is done to the end. IDARA no longer opens the page and leaves the rest to you.
- If llama.cpp cannot run a model, Ollama answers instead, and the settings say why.

## 1.62.0 (2026-12-28)

- **The small window works in front of you, on your computer.** Songs, videos and pages open in your own browser, never in IDARA's side panel, and it no longer asks which browser.
- One song at a time: what was playing is paused first, and the same request never opens a second video.
- "Pause", "resume", "next song" and "louder" work for whatever is playing on the computer.
- A file made from the small window opens in Word, Excel or its own program.
- Without a file in your request, the small window has only the tools that control the computer and answer questions.

## 1.61.0 (2026-12-28)

- **Each tool checks its own work.** The file it wrote is opened again right away. If nothing changed, a value is missing or the file is broken, the AI is told and fixes it at the next step.
- **Answers come sooner after a file is made.** The AI no longer reads the whole work a second time when the tools have already checked it. It still does when you ask for several things at once, or set rules ("in 5 lines", "without dates").

## 1.60.5 (2026-12-28)

- The web page IDARA uses no longer covers the whole window when you open IDARA again after it worked minimised.

## 1.60.4 (2026-12-28)

- In the small window, a local model works with the program open on your screen, not with IDARA's own file tools. Name a file or a folder to use those.
- A short answer like "simple line" goes on with the work in your open Excel. IDARA no longer asks for the file there: if it cannot do it, it says so.

## 1.60.3 (2026-12-28)

- **The small window is about what is open on your screen.** It reads the window behind it before it answers, works in that window, and no longer asks which file you mean. Opening, playing, searching the web or making a new file work as before.
- With Excel in front, it works in that open file first, however you say it.
- An open Excel file is found even when an invisible overlay of another program lies over it. If none is open, IDARA says what it sees on the screen.

## 1.60.2 (2026-12-28)

- **The first answer starts sooner.** Your local model is loaded when IDARA opens, right after the splash screen, while you write your first question.
- Over an open Excel file, the small window works in that file: "add borders to excel" no longer asks for its path or the range.
- In cmd, what you type while IDARA still works is kept for your next line. It was lost before.

## 1.60.1 (2026-12-28)

- **Follows the whole request with local models.** When you ask for several things at once, each one is listed for the model and checked before you see the answer. What is missing sends it back to work.
- Rules like "in 5 lines", "without dates" or "only the names" are checked too.
- The check now sees every sheet of an Excel file and the text of the slides.
- A short letter or note you asked for is no longer made longer.

## 1.60.0 (2026-12-28)

- **The chat goes on naturally with local models.** The model now remembers what it did for your last request and what it found, not only the words.
- **"Complete it", "continue", "you didn't finish"** go on with your last request, with the right tools.
- A web search left over from an earlier message no longer starts again in the next one.
- **Continue where it stopped**: a button when a work was stopped, failed, or IDARA was closed in the middle. The finished steps are kept, also after a restart.
- A long recording that was cut off is not heard again from the start.

## 1.59.1 (2026-12-28)

- **Phone: you see what the small window is doing**, its steps and its answer.
- **Fewer notifications.** Nothing pops up on the computer for what you are looking at, or for a short work while IDARA is open.
- The phone stays quiet while its app is open, and while you are at the computer. A question you did not answer comes to the phone once you are away.
- A green dot on IDARA when it finished while its bubble was closed.

## 1.59.0 (2026-12-28)

- **Small window: click IDARA to close the bubble**, click again to open it.
- **Drag IDARA** to the other side of the screen, or up and down. It stays where you put it.
- Excel: your next words stay with the same workbook, also when another window came in front. "It's empty" makes IDARA do the work again, and the empty sheets it left are filled.

## 1.58.2 (2026-12-28)

- **"Add borders to the table" in Excel gives borders you can see**: thin black lines around every cell, also on a table that had very pale ones. In an open workbook and in Excel files.
- **IDARA no longer says "done" when nothing changed in Excel**: it does the work, or says that it could not.
- **"You sure?", "nothing changed", "in red"**: short replies stay with the open workbook. When you doubt, it does the work again instead of making another file.
- **"Split it so each commune has its sheet"** in the open workbook: one step in Excel, a new sheet for each value of the column, with the titles, the look and the widths. The first sheet stays.
- "continue" goes on with the work in Excel instead of looking for a video.
- A failed file is told in plain words, without the names of internal tools.

## 1.58.1 (2026-12-27)

- **IDARA asks much less**: seeing the open windows, opening a program, clicking, typing, moving files and running a safe command go straight on, in the small window, the main window and cmd.
- It still asks before it deletes, closes, sends or pays, before a command that can do harm, and before your keys, your accounts or your screen go to an online service.
- **Yes and No buttons**: when an answer ends with a question ("Would you like me to …?"), press Yes or No under it, in the small window, in the main window or on your phone. The phone app you have already shows them.
- **"Open Chrome and play …" plays the song** in Chrome, instead of stopping at the search results.
- In cmd, `/yes` brings back a question before every step.

## 1.58.0 (2026-12-27)

- **A new chat starts empty**: no preview, no file, no presentation, video or map of another chat, in the window and for the model. Go back to a chat and its files are there again.
- To use a file of another chat, attach it or write its full name. The files of your other chats stay under Files, closed until you click.
- A new document no longer takes the place of one with the same name made in another chat.

## 1.57.0 (2026-12-27)

- **Works in the Excel file you have open**: open a workbook, press Ctrl + Space and ask: "add a total under this column", "sort by price", "make a chart", "how much is the average". IDARA does it in the open workbook: formulas, values, colours, sorting, filters, tables, charts, rows, columns and sheets.
- It asks before it writes over cells that hold something, and before it deletes. It keeps a copy of the file as it was, and does not save: you press Ctrl + S.

## 1.56.0 (2026-12-27)

- **"Open Gmail and write to …" does all of it**: from the small window, IDARA opens a new message in your own browser (Chrome when you name it), waits for it, then writes the subject and the message. Outlook on the web too. It never presses Send. When you name Gmail and no message is open, it opens one. (Windows)
- **"Open YouTube", "play …": IDARA asks which browser**, yours or its own, once in a conversation. Say it yourself ("in Chrome", "in IDARA") and it does not ask. In your browser it opens the site or the video; to pause it or work on the page, use the one of IDARA.
- "Open YouTube and play …" starts at once, without planning.
- On the phone, an old chat that was cut off when IDARA closed no longer shows as running beside the one that is.

## 1.55.1 (2026-12-27)

- **Writing in an open mail works in a full inbox**: IDARA stopped reading a long page before it came to the new message, and made a Word file instead. It now goes straight to the fields of the page. When a message is open and it cannot write in it, it says so and makes no file.
- **The opening screen of the window shows the assistant**, in the colour of the theme, in place of the circle.

## 1.55.0 (2026-12-27)

- **Effort: Low, Medium, Max** takes the place of "Work more", under the chat box. Low: a quick draft. Medium: planned, made, checked, as before. Max: each page made one by one, as "Work more" did. The thinking stays a choice of its own.
- **Delete the files made in your conversations**: a bin beside each one in Files, and "Delete all". They go to the recycle bin of Windows, and off the list of the phone.
- The list of boards has the look of the app.
- In cmd: `/effort low`, `/effort medium`, `/effort max`.

## 1.54.0 (2026-12-27)

- **The quick window follows what you select**: leave it open and select another text with the mouse. It is taken by itself, and the last button (Explain, Translate…) is done again on it. "Follow what I select" switches this off. (Windows)
- **Explain can look on the web** when the text speaks of something the model does not know well, and shows the sites it read. A question about the text can too. Only the words of the search are sent.
- **It writes where you are**: with a mail or a form open, press the quick key and say "write a letter to ask for a day off". IDARA looks at the window, sees where the cursor is, and writes the subject and the message in their fields. It never presses Send. It can also answer about what is on the screen. (Windows, from the quick window)
- **From the big window to the small one, and back**: a button at the top of the window goes on in the small one with the same conversation; **Main** in the small one brings it back, with what was said there.
- **The phone app has a new icon**: the yellow assistant on dark, like the inside of the app. The white circle on its opening screen is gone.
- **The use of your programs starts faster**: on some computers Windows took many seconds before each step.
- On the phone: Settings → Phone → Get the app, once more.

## 1.53.0 (2026-12-27)

- **A new design of the phone app**: dark, with one strong colour for what matters now. Green: IDARA works, with the step and the time. Red: it waits for your answer, with No and Yes right there.
- **A menu with three names**: Home, Chats and Files. The files can be shown by kind: Excel, PowerPoint, Word, PDF.
- The new look comes with the app: Settings → Phone → Get the app, once more.
- **A clearer bar at the top**: the pages are written straight on the black frame, the open one is white, the buttons are round with a thin line, and "New chat" has its own colour in every theme.
- **Excel, charts, PDF and the other pages fill the whole right side**: the coloured light stays on Home only.

## 1.52.0 (2026-12-27)

- **A new design of the window**: a black frame, one bar at the top with every page, the conversation on a calm colour, and the files in front of a coloured light. Each of the six themes has its own pair, by day and by night.
- **The main page shows your last files**, one click away, and how many IDARA made this week. While it works, it says there what it is doing. "See all" lists every file made in your conversations.
- **The steps of a work are in one card**, under a line that says what IDARA does now.
- The light flows while IDARA works and stands still at rest. The ball is there when you speak.
- The labels say where your messages go: "private, on your computer" with a model of this computer, or "online model, with Claude" (ChatGPT, Grok).
- The letters of the window come with IDARA: the same look without the internet.

## 1.51.0 (2026-12-27)

- **The quick key opens IDARA from the right edge of the screen**: a black tab with a bubble to write in. The answer, the files and the questions are in the bubble. Around it, you can still click on what is behind.
- On the tab: New (another conversation), Open (go on in the window of IDARA) and Close. The same keys, or Esc, close it too.
- **A new look for the phone app**: what IDARA does now is said at the top, then your chats and your files.
- **See where a work is**: its steps one by one, the time, and how far it is. In a chat, "What it did" shows the steps of a finished work.
- **Files open inside the phone app**: Excel as tables with its sheets, PDF and PowerPoint page by page (two fingers to enlarge), Word, pictures and text. Save, Share and another app are under the three dots.
- **A new logo**: the assistant, a simple head with two eyes that is also a speech bubble, in place of the ball. It is on the white icon of the app and of the shortcuts in the colour of your theme, on the phone, in the chat and in cmd. The ball stays on the page where the phone connects.
- The new look comes with the app: Settings → Phone → Get the app, once more.

## 1.50.0 (2026-12-27)

- **The phone app shows what your computer does**: its conversations while they are written, the finished files, and a notification at the end. When IDARA asks something, say yes or no on the phone.
- The phone gives no work and sends nothing any more: no writing, voice, camera or files. Get the new app once: Settings → Phone → Get the app.
- **"Keep IDARA running when I close it" stays off until you switch it on**: connecting a phone no longer switches it on.
- **"Transcribe this" with a picture reads the picture**: IDARA no longer looks for a sound in it.

## 1.49.2 (2026-12-27)

- **The quick window (Ctrl+Shift+Space) does the work**: it has the tools of IDARA. Play a song, search the web, make a file; it asks you before it removes or changes something. Before, it could only answer in words.
- **A new look for it**: the style and the colour of your theme, in the middle of the screen, as high as its answer.
- "Play weeknd starboy" plays the song on YouTube, also when you do not write "YouTube".

## 1.49.1 (2026-12-27)

- **Every colour has the style of Horizon**: the light at the top, the night sky with its stars, the small points behind the conversation. Each one in its own colour, in light and in dark.
- Slate: the ball is grey again, without red.

## 1.49.0 (2026-12-27)

- **IDARA on your Android phone.** Settings → **Phone** → "Connect a phone": a first code installs the app, a second one connects it. Android 10 or newer.
- **Ask from the phone**, by writing or by speaking. Your computer does the work and writes down what you say.
- **Send files both ways**: a photo, a scan or any file to the computer; the finished file to the phone, to open, save or share. From the computer: "send it to my phone", or the button on the file.
- **The phone tells you when the work is done**, or when IDARA has a question. You can answer it from there.
- **Made to be safe.** Off until you switch it on. The phone speaks straight to your computer, encrypted, on your own network; nothing passes through a server. Each phone needs your yes on the computer, and one click takes its access away. It cannot run commands or programs unless you allow it.
- **Quick key: Ctrl+Shift+Space**, in any program. Select a text, press it, and translate, correct, improve or sum it up; one click puts the new text in its place. You can change the key.
- **"It's done"**: Windows tells you when a long work is finished and you are in another window.

## 1.48.1 (2026-12-26)

- **Text runs smoothly** in the window, in the thinking and in the answer: no more two words, then three, then a whole sentence at once.
- A long history of conversations no longer slows the text down while IDARA writes.

## 1.48.0 (2026-12-26)

- **Erase an object from a photo**: "remove the man on the left from this photo". What was behind is filled in; the rest of the photo does not change.
- **Old and bad photos put right**: colours for a black and white photo, grain taken away, the blur of a moved photo made sharper.
- **Voice and music of a song in two files**: "make a karaoke of this song.mp3".
- **Recordings cleaned better.** The noise around a voice goes and the voice changes less. For a video, you also get the video with its clean sound.
- All of it stays on your computer. Each tool is downloaded the first time you use it (8 to 208 MB).

## 1.47.0 (2026-12-26)

- **ORDO is now called IDARA**: the window, the installer, the shortcuts, the right click in a folder, and the name it gives itself. Install over ORDO: it takes its place, and your files, conversations, settings and models stay.
- In cmd, type `idara`. `ordo` still works.
- **The window can control your PC too, as cmd does.** Ask "open calculator and compute 125 * 48" or "which windows are open". IDARA asks you before it opens or uses a program.
- "Can you control my Windows?" is answered yes, in the window and in cmd.
- **Choose the design of a PowerPoint.** When you ask for one, the panel beside the chat shows 30 designs as they really look. Click one: the slides are made with it. IDARA prepares the content meanwhile.
- **Change it after, in one click.** The new tab "Designs" draws a finished presentation again in another design: same words, figures, pictures and notes, without asking the AI. Undo brings the old one back.
- "Let IDARA choose" takes the design that fits the subject. Without an answer for 2 minutes, it does so by itself. A design named in your request ("dark theme") is used without asking.
- **All presentations have a new, professional look.** Large clear figures, larger text, cards of one kind, open tables with thin lines, steps on one line, clean charts. Gone: the circles behind the figures, the ring logo, the ribbons, the titles in capitals, the loud coloured box on each slide and the figures piled on the title slide.
- In an Arabic presentation, the drawing of the design is on the left: it no longer goes behind the title.
- A presentation takes less space on the disk after a change of design: the same background is saved once.
- **Scans are read faster, cell by cell too.** Only the words of each cell are given to the reader, without the empty paper around them. The letters stay as large as before. In our tests the reading took 25 to 40% less time, with no cell lost. On a graphics card, texts and second looks are read four at a time too.
- **The words of a table taken from a PDF or a scan are never replaced by the AI.** It says which ones look wrong; you decide, with a click on the yellow cells or by writing which word becomes which.
- **Videos show their figures.** What the voice says about a country ("$173 billion") is now written large on its map. When countries are compared, a chart puts them side by side, with how many times one is the other.
- **Large figures in videos are written right.** "19,8 millions" was shown as "198 millions", and in Arabic the word stood on the wrong side of the figure. The charts of a French video write 14,5.
- **No more logo in videos.** The turning ring of the first and last pictures is gone, and the small one of the figures design too.
- A map of one country shows all of it, no longer cut at the edges.
- A video about GDP, the economy or inflation takes the figures design by itself. "End of Report" is no longer the last picture of a comparison.
- **The Arabic voice no longer gives up on a slow computer.** A passage that took more than 5 minutes ended with "fetch failed". The same is fixed for transcripts and scans.

## 1.44.2 (2026-12-26)

- **PDFs with tables are read much faster.** When the lines of a table are drawn, its rows and columns come straight from the lines. The slow model is asked only for the other tables.
- Titles joined over several rows or columns are kept joined more often.
- **"Best accuracy for scans" shows if it is on or off.** Off now really means off: each table is read whole, on the graphics card too, which is faster. On reads it cell by cell. While a scan is read, ORDO says which way it reads.

## 1.44.1 (2026-12-26)

- **Closing the settings no longer closes ORDO.** The X of the settings was under the X of the window. Panels and dialogs now stay below the buttons of the window.

## 1.44.0 (2026-12-25)

- **Scanned tables are checked column by column.** ORDO now marks in yellow a date that does not exist (34/05/1990), a card or telephone number with another length than the others of its column, a row number that is missing or repeated, and a total that does not add up. The reason is written on the cell, in the Excel file too.
- Such a cell is read once more, larger. If the new reading fits the column, it is only suggested: ORDO never changes it by itself. Keep it, take the suggestion, or type what the paper says.
- Figures that were read in two ways are yellow too, no longer only written under the table. This also works in French tables.
- It is for scans read from now on; other tables are not checked this way.
- **Docling says where it reads.** While a PDF is read, ORDO now shows "on the graphics card", or "on the processor" with the reason: the card is not set up yet, it has no room, or it failed. The settings tell how much memory of the card was really used.
- Choosing the processor for transcriptions no longer takes the card away from Docling. When the card is full, ORDO waits longer for the chat model to leave it.

## 1.43.0 (2026-12-25)

- **A much better web search**, free and without a key: ORDO now uses the Parallel search, made for AI, which gives the text of the pages and not only their titles. Answers have facts, prices and links, in seconds, in Arabic, French and English.
- "Laptops under 3500dh in Morocco": shops that do not open for ORDO are no longer lost, their products and prices are taken from the text of the search. A price that is not clearly the one of a product is left out, and what is out of stock is marked.
- In Settings, *Better web search (Parallel)* switches it off. Only the words searched are sent to parallel.ai, never your files. Off, or when it does not answer: DuckDuckGo and Bing, as before.

## 1.42.2 (2026-12-25)

- **ORDO goes further before it answers.** When the search results or the page it opened do not say what you asked, ORDO now searches inside the site by itself (its search box, its map, its links) and only then answers.
- **It knows what a website has.** Every page it opens now comes with the site's real menu and addresses, hidden menus included, so it no longer makes addresses up. If it still tries one that does not exist, it goes back to the site's home page and searches from there.
- Search results are only a way in: the pages themselves are opened and read, also those that need a real browser, and the best one stays open in front of you instead of the DuckDuckGo list.
- A site that refuses programs is told to you, and the answer is looked for elsewhere. The price of a passport, a ticket or fuel is no longer searched in shops.

## 1.42.1 (2026-12-25)

- **ORDO goes inside the websites**: "search inside 10 websites about laptops under 3500dh in Morocco" opens the shops one by one, looks at their next pages, keeps what is at your price, leaves out bags and chargers, and opens product pages to read their details. You get the list with links, and an Excel file. A site that refuses programs is replaced by another and named.
- It works for "find me a phone under 2000dh", « cherche dans 10 sites… », "قلب ليا على لابتوب بأقل من 3500 درهم", and "just search any website" said after a request. ORDO no longer asks you which websites, and no longer looks in your files for it.
- "Search 8 websites about…" on any subject opens that many different websites and goes inside them.
- **Undo in the window**: say "undo", "annule" or "تراجع". The file made by your last request leaves the results, a result that was changed is put back as it was. The files you attach are never changed.
- **"Fix the rotation" of a PDF in one go**: the model no longer guesses the degrees; ORDO looks at each page, unless you give the degrees or the side.
- ORDO remembers the files it made even when it wrote nothing with them, and always says when a file is ready.
- The progress of a scan stays still on the main page: only the percentage and the page change.
- A result is no longer named resultats_resultats_….

## 1.42.0 (2026-12-25)

- **Archives, in the window and in cmd** (*Archive*): ORDO opens .zip, .rar, .7z, .tar, .gz, .iso, .cab…, also with a password or cut in parts, and makes .zip, .7z and .tar. You do not need WinRAR to open a .rar. To make a .rar, WinRAR must be installed: its format belongs to it.
- **Make files smaller** (*Make smaller*): "compress this PDF under 2 MB". Works on PDF, pictures, Word, PowerPoint and Excel files with pictures, videos and sounds. The originals are kept.
- **Attach archives and larger files**: .rar, .7z and other archives can be attached, and archives, PDF and Office files can be up to 200 MB (20 MB before).
- **Tools that only cmd had are now in the window**: resize or convert many pictures, convert many files, and look at the pages of a PDF (with a model that sees pictures).
- The pages of a PDF can be saved as pictures (PNG or JPG).
- **Faster on the file itself**: to make a PDF smaller, turn its pages or open an archive, ORDO no longer reads the whole document first.
- The review no longer calls the files of an archive, or smaller and turned files, "too short".

## 1.41.8 (2026-12-25)

- **The window no longer stays black.** When the page, its process or the one of the graphics card stops, ORDO shows the window again by itself. An error in one panel or one message stays there, with "Show it again"; the rest keeps working. The reason is written in `Documents\ORDO\.ordo\window.log`, on your computer only.
- **"Fix the rotation" of a PDF looks at each page** and turns only the wrong ones, each in its own direction (needs Docling). When all the pages are already right, ORDO says so and changes nothing.
- **Scans on their side are turned before they are read**, so their tables come out right.
- A scanned PDF that was turned, joined or split is no longer judged "too short" by the review, and the model no longer tries again and again to start Python.

## 1.41.7 (2026-12-25)

- **Docling can read on your NVIDIA graphics card.** Settings → Documents and sound → "Docling on the graphics card" → Install (2.2 GB, one time; 7 GB free during the installation; driver 580 or newer). The layout, the tables and the letters of scans are then computed on the card. In cmd: `/docling card`. When the card has no room, or something fails on it, the processor reads the file as before, and the settings say why.
- **PDF files open faster**: Docling gets ready as soon as you attach a PDF, while you write your question.

## 1.41.6 (2026-12-25)

- **Select the yellow cells you want to keep.** "Select" above a table lets you click several yellow cells, then "Keep selected as is" or "Correct selected" for them all together. "Select all" takes them all, and you can take some out. It works in the Excel panel and on the board; the other yellow cells stay to check.
- A cell kept as it is stays kept when you delete another row or column in the Excel panel.

## 1.41.5 (2026-12-25)

- **The spelling check knows Morocco.** About 1,700 words of Moroccan places (regions, provinces, communes, towns), family names, first names and offices were added. When a scan misreads one of them by a dot or a letter, the right name is suggested much more often: in a test on names read with one wrong letter, 123 of 143 in place of 45; on places, 179 of 194 in place of 90. It still only suggests: you decide.

## 1.41.4 (2026-12-25)

- **Spaces in the wrong places are found.** In an Arabic table read from a scan, "عب دالواح دتصحي" is now marked as a whole, with "عبد الواحد تصحيح" as the suggestion. You still decide for each one.
- **A long text keeps PaddleOCR's reading.** When the two readers saw different numbers in a cell, the text of the first one, with its misplaced spaces, could replace the better one. Now this happens only in a cell that is a number; in the others the doubt is shown.

## 1.41.3 (2026-12-25)

- **PaddleOCR gives the graphics card more to do.** The cells of a table were sent one after the other, so the card mostly waited for the processor. With a graphics card, four cells are now read at the same time.
- **PaddleOCR and the transcription work on the graphics card again when the chat model fills it.** The chat model (Ollama) stayed in the memory of the card, so there was no room and the processor did the work. Now ORDO asks Ollama to let it go first; it comes back by itself at the next answer.

## 1.41.2 (2026-12-25)

- **The same PDF given twice can be merged with itself.** Before, ORDO saw one file and said "merge needs at least two PDF files".
- **Two different files with the same name** in one conversation no longer replace each other: the second one is called "NAME_2".

## 1.41.1 (2026-12-25)

- **What you correct or keep is saved in the table.** In the Excel panel, every change goes into the Excel file in "resultats" and onto the board at once; a line under the title says so. What you correct on the board goes into the Excel file and the panel. If the file is open in Excel, or was changed there, ORDO says so and does not write over it.
- **Every word to check can be seen.** A doubtful word in the names of the columns was counted but not yellow: now it is, and it can be clicked. "Show it" brings the next yellow word into view, with its choices.
- **PaddleOCR reads table cells about twice as fast**: a small cell is no longer enlarged to the size of half a page. On a test table of 72 cells, without a graphics card: 176 seconds in all in place of 294, with 68 cells exactly right in place of 69. Nothing has to be downloaded again.

## 1.41.0 (2026-12-25)

- **Scanned tables are read cell by cell.** PaddleOCR gets each cell alone, framed by the ruled lines of the table, so it no longer mixes up small letters or misses the numbers and dates of a crowded cell. With a graphics card this is done for every table that has clear rows; without one, for up to 120 cells (about 3 seconds each), or for all with "Best accuracy for scans".
- **Excel no longer says "We found a problem with some content"**: the files leave out nothing that Excel needs, so the table also keeps its side: an Arabic table begins at the right.
- **Excel tables easier to read**: wider columns, and rows no higher than their text.
- **All the tables of a file, one tab each**: the Excel panel shows every sheet, what you change in each is kept, and the download holds them all.
- **Fixed: "A JavaScript error occurred in the main process"** (ENOTEMPTY) when a table was downloaded as Excel.
- **It no longer gets stuck.** When PaddleOCR repeats the same words again and again, it is stopped at once.
- A cell where the two readers see different numbers is looked at once more, larger, and marked if it stays doubtful.

## 1.40.1 (2026-12-25)

- **Each conversation reads its files itself.** A PDF or a scan given in a new conversation is read anew: what an older conversation read, or what you corrected there, no longer appears. In the same conversation it is still read only once.
- **"Scan it again"** (also in French and Arabic) reads the file again in the same conversation.
- The Excel file of extracted tables no longer replaces the one another conversation made: the new one is called "NAME 2".

## 1.40.0 (2026-12-25)

- **Doubtful words in the Excel file.** Their cells are yellow with a note, and a last sheet lists them with the suggestions and a link to each cell. What you corrected or kept on the board is followed when you ask for the Excel file again.
- **Arabic tables begin at the right.** On the board and in the Excel panel, the first column of the paper is now the first at the right.
- **Better tables on the board**: borders, names of the columns, more room.
- **Excel files that look finished**: names of the columns in colour, borders, widths that fit the text, totals in bold, filters, first row always in view, ready to print. The data stays in the same cells. (A very big file, over 6 MB, keeps the plain look.)

## 1.39.0 (2026-12-25)

- **ffmpeg for your videos, in the window and in cmd.** Ask to cut, join, compress, convert, turn, subtitle, put a logo, make a GIF, take pictures out of a video… The AI writes the ffmpeg command, ORDO runs it. Your first file is never changed: the result is a new file. Nothing to install yourself (about 40 MB, downloaded the first time).
- **"Cut this video" starts at once.** A video attached only to be cut or converted is no longer transcribed first.
- **HyperFrames, with Claude, ChatGPT and Grok only.** For a video with its own design, the model writes a page (HTML) and HyperFrames films it on your computer; the model then looks at moments of the film and corrects it. Downloaded with the first such video (about 220 MB on the disk), its statistics and cloud are off. Local models keep the video templates.
- **Playwright for harder work on websites.** The same steps on many pages, a long form for each row of an Excel file, waiting for something: the AI writes one script and it runs in your Edge or Chrome, with a profile of its own. ORDO asks you before it sends, pays, publishes, deletes, or gives a file to a site, and it never types a password.

## 1.38.1 (2026-12-25)

- **Scans are read more exactly.** A tilted page is straightened first, and each table is given to PaddleOCR-VL as sharp as it can use.
- **Crowded tables with small text** (12 columns, 20 rows…) are read a few rows at a time, larger. Words of a cell written on several lines are no longer stuck together, and the empty column at the edge of a photo is gone.
- **Scans with a hidden text are read again.** Many scanners put their own text, often wrong, behind the picture: ORDO used to believe it. Now it reads the picture itself.
- **Figures are checked.** A figure or a word the two readers see differently is looked at again, alone and larger: two readings that agree are believed. When a table has a total, each column is added up. What is still not sure is written under the table on the board (⚠ To check on the paper), never put into the Excel file as a remark.
- **Best accuracy** (Settings → *Best accuracy for scans*, or `/scan best` in cmd): every page is read fully by PaddleOCR-VL, also in long files, and each table twice. Slower; off at first.
- A scan read by 1.38.0 is read again once, the next time you use it. If you had corrected it on the board, your version stays as it is.

## 1.38.0 (2026-12-25)

- **Scans are read by PaddleOCR-VL 1.8**, on your computer, in Arabic and French. Attach a scanned PDF, or a photo of a document and say what you want from it: Docling finds the texts and the tables on the page, PaddleOCR-VL reads each one. It is downloaded with the first scan (1.8 GB, one time); Settings → *Reader of scans*, or `/scan` in cmd. A graphics card is used when it has room; without one a page takes about a minute, and beyond 6 pages only the tables are read by it.
- **What was read is saved on the board** of the conversation: a card for each page (up to 12 pages) and one for each table. A file is read once.
- **"Put all the tables in Excel"** makes one Excel file, a sheet for each table. A table you corrected on the board goes corrected into Excel; one you deleted is left out. When the two readers see different figures, ORDO tells you which ones to compare with the paper.
- **Numbers from PDF and Word tables are right in Excel**: "1.245" beside "3.450.000,00" is now 1245 (it became 1.245), and "87 %" is a number Excel can use. When a table does not show which one it is, the cell keeps what is written. A column under a joined title keeps it: "Budget (MDH) - Prévu".

## 1.37.5 (2026-12-25)

- **Atlas with one button.** Settings → *Darija model* → *Install Atlas-Chat 9B (5.8 GB)*, or `/darija install` in cmd. Ollama downloads it, with the progress and a stop; it is chosen when it is ready, also when Settings was closed. It stays optional.

## 1.37.4 (2026-12-25)

- **Darija model (optional).** Settings → *Darija model*, or `/darija` in cmd: a model that knows Darija, such as Atlas-Chat 9B, puts the Darija of a recording into standard Arabic before the notes are made. It goes over a recording only once, sentence by sentence, and it is kept; stopped in the middle, it goes on from there. Your usual model does all the rest. A sentence whose figures change, or whose "no" is lost, is not taken. Such a model still makes mistakes: check what matters. Without one, nothing is converted. This takes the place of the *Writing model* of 1.37.3.
- **A report is no longer a copy of the talk.** The notes and the pages of a recording are written in the words of a report; only figures, dates, names and titles stay exact. A page that repeats phrases of the speech (nine words or more in a row) is written again.
- With a Darija model, a recording read before is converted once, without transcribing it again, and its notes are made again. Notes that you changed on the board stay as they are.

## 1.37.3 (2026-12-25)

- **Writing model.** Settings → *Writing model*, or `/writer` in cmd: a second model for the language work. It corrects the transcripts, writes the Word and PDF reports made from recordings and long documents, and does "fix the Arabic in it". Your usual model keeps the chat, the tools and the files. The computer changes model as few times as possible. When you pick another writing model, a recording corrected before is corrected again by the new one.
- The setting is used with a chat model of your computer. An online writing model is possible: ORDO tells you that the text then leaves your computer.

## 1.37.2 (2026-12-24)

- **A report from a recording is written from corrected words.** The transcription mishears some words. Before the notes and the report, the model now corrects the spelling, the grammar and the misheard words of the text, part by part, once. A figure is never changed: when the same thing was heard with two figures, the chat gives both with their times, to check by ear.
- **"Fix the Arabic in it" goes over the whole Word file**, not only the sentence you quote: spelling, grammar, misheard words, spoken Moroccan put into written Arabic. The layout and the figures stay. Repeated lines and scraps of speech are taken out. The chat lists the words changed and the lines removed. In French and English too.
- **Cleaner reports from recordings**: no more "content:", "who speaks:" or cut-off sentences left at the end of a chapter.

## 1.37.1 (2026-12-24)

- **ORDO finds your own tools more easily.** Say the words of the name in any order, in Arabic too. In the script, `names: price with tax, prix TTC` gives other names to it. When you ask for your tool, ORDO no longer takes one of its own that does something close.
- **What your tool makes opens by itself** in the side panel: page, picture, video, PDF, Excel, Word or PowerPoint.

## 1.37.0 (2026-12-24)

- **My tools.** Your own tools in your ORDO, on your computer only. Settings → *My tools*: add a Python script (or put it in `Documents\ORDO\my-tools`), and ORDO uses it like its own tools, in the window and in cmd (`/tools`). The first line of the script says what it does. Each tool has its switch. ORDO shows you the script and asks before its first run, and again when it changes.
- **Connected tools (MCP) and skills in the window too**, not only in cmd: *Connect (MCP)* takes the command or the address of a tool, and its key.
- *Clear data* now leaves your tools and skills, unless you tick them.

## 1.36.0 (2026-12-24)

- **Map videos.** "Make a map video of a trip from Casablanca to Paris to Istanbul": the camera comes near, the line travels from place to place and the names appear. Also countries that light up one after the other, countries coloured by a figure, towns as circles, and your own places (Excel with coordinates, KML, GeoJSON). In every design, with the music and the voice. The map is inside ORDO and works offline: countries and towns, no streets.
- **Start over.** Settings, at the bottom: *Clear data…* removes the conversations, the boards, what ORDO remembers, the transcripts and the settings. Your files, your API keys and the downloaded engines stay unless you tick them; files go to the recycle bin.

## 1.35.9 (2026-12-24)

- **Prices from websites: ORDO goes into the sites.** "Scrape the prices of laptops and save them in Excel" stayed on the list of search results, and a small model then typed a few rows by itself. Now ORDO opens each shop of the results, goes through its next pages, and takes the name, price, old price, site and link of every product. It says which sites it could not read.
- **No Excel typed from a list of search results**, and no more question about which fields you want.

## 1.35.8 (2026-12-24)

- **Reading aloud starts after the first sentences**, and the rest is made while you listen; before, a long document was silent until all its sound was ready. Stop now really stops the voice, and keeps what was said so far.
- **"Read it for me" reads the file ORDO just made**, not the recording it came from. "It", "the report" or "the Word" mean that file for the other requests too, unless you name the recording. Technical notes of ORDO are no longer read aloud, and it says so when a very long file is read only in part.
- **PDFs look like the preview**: the same fonts, sizes, colours and tables as the document you see in ORDO, instead of the green style and, before 1.35.6, Tahoma.
- **Big files use the board too.** Ask for a summary, the points or a report of a long PDF, Word, PowerPoint or text file: ORDO reads it once, part by part to its last page, and puts its notes on the board, one card for each subject with its page. Correct or delete a card, and later answers and reports follow. A precise question about a file is still answered at once by a search in it.
- **Arabic PDFs are read with normal letters** when a big file is read: some hold the printed shapes of the letters, which a model reads badly.

## 1.35.7 (2026-12-24)

- **No more charts that mean nothing.** A chart is drawn only when its figures measure the same thing: 40 %, 12 companies and 1 refinery side by side are refused. Its title says the unit. A report on a recording has charts only when you ask for them.
- **Several charts with the same name show in Word and PDF**: "chart (2).png" was written as code instead of the picture.
- **An Arabic recording gives Arabic notes.** Notes that a small model wrote in English are written again in Arabic, with the same figures. Notes made by an earlier version are corrected too, without reading the recording again.
- **A subject that comes back later goes into the same chapter**, instead of having its part three times.

## 1.35.6 (2026-12-24)

- **Arabic PDFs look professional**: IBM Plex Sans Arabic instead of Tahoma, clear titles, more air between the lines, clean tables and page numbers when printed from the window.
- **A report on a recording tells what was said in it, whatever the model writes.** Each page is compared with the notes of the recording: general talk that nobody said goes out, and what the model forgot is put back as it was noted.
- **No commands in the text.** A model that writes `write_page: {…}` in its page no longer leaves it in the document; points and parts run together in one block are put on their own lines, and a title is not written twice.
- **Pictures show in the side panel and in the printed PDF**, also when their name has spaces or Arabic words. A picture that does not exist leaves no trace.
- **Clearer while it reads a recording**: "part 3 of 19, from minute 16 of the recording" instead of "3/19 · 16:23".
- **Telling the voices apart is about 5 times quicker** on a recording longer than 5 minutes.

## 1.35.5 (2026-12-24)

- **Transcribing on the graphics card keeps what is really quicker.** ORDO hears one piece at a time, then tries two, three, four, and measures: one more is kept only when the recording goes at least 15 % quicker and the card stays near 80 %. Before, it filled the card without looking whether that helped.
- While it transcribes, the chat shows the speed ("14×" = 14 minutes of recording in one minute) and how many pieces it hears at once.

## 1.35.4 (2026-12-24)

- **Each conversation has its own board**: open another conversation and its board comes with it. A new conversation starts with an empty one, and what you put there before the first message stays with it.
- **The model works on the board of its conversation only**, unless you name another board.
- **A recording used in two conversations has its cards in both**: changes in one stay in that one. A new conversation starts from your last corrections and removals.
- **Your boards from before are kept**: choose them in the menu at the top of the board.

## 1.35.3 (2026-12-24)

- **A long recording is read once, all of it, and remembered.** ORDO cuts it into parts small enough for the model to read each one whole, writes down who said what with the time, looks for figures that were missed, then puts everything together by subject. The notes are kept on your computer: a second report, a list or a question starts from them and goes back to the words said at that moment, instead of the first minutes. Stopped in the middle, it goes on from there.
- **The notes of a recording are on a board**: one card for each subject, with its time, and the whole text beside them. Correct a card, and ORDO uses your correction in every later answer and document. Delete a card, and the model no longer gets that subject: neither the notes nor the words that were said, in the chat, in documents and on the board. Ctrl+Z gives it back.
- **No more empty reports.** When nothing could be read in the file, or it cannot be found, ORDO says so and makes no document. Before, it filled the pages with general talk.
- **A report on a recording tells what was said**: subject by subject to the end of the recording, who asked, who answered, with the figures and the texts of law. No recommendations unless you ask, and nothing supposed ("likely", "typically"): such a sentence is written again or taken out.
- Lines are no longer cut after "Bill No." or "art.".

## 1.35.2 (2026-12-24)

- **A document made from a recording holds the whole recording.** "Make a point list in Word from the transcript" used only its first minutes; now the whole text is read, part by part.
- **"A point list" gives points**: each thing with what it is, in simple words, and no chapters around it.
- **"In Arabic" after a Word document translates that document, all of it** (or in French, in English), with its tables and pictures. Each part is compared with the original: missing lines or figures are done again. Before, a new and shorter document was written.
- **A recording is listened to once.** Every later request uses what was written, whatever it asks for. It is heard again only when you ask who speaks for the first time, or when you want it.
- **"Transcribe this and make a report in Arabic"** takes the same way in every wording: the report is made from the whole recording (« قاد تقرير », "rapport", "PV" too).
- **The graphics card works fuller when it transcribes**: it hears up to 4 pieces of the recording at the same time, by the memory it has free, and not one after the other. On an NVIDIA card, ORDO looks at its load every few seconds and stays around 80%. If that is too much for the card, it goes back to one piece at a time.
- The card of a recording with a long name stays inside the chat.

## 1.35.1 (2026-12-24)

- **"Transcribe this and add who talks" gives the whole recording.** ORDO used to show a model of this computer the beginning only; it copied it, changed words and offered to "continue", although everything was already written. Now ORDO gives the text itself, word for word, says until which minute it goes, and puts all of it in a file (Word when you ask for Word).
- **The names of the persons, in the whole text.** They come from what is said in the recording ("the floor is for …", "thank you, Mr …"), looked for through all of it. A name that nobody says is never written: that voice keeps its number. Say "voice 3 is …" and it is written everywhere.

## 1.35.0 (2026-12-24)

- **Transcriptions and the Arabic voice use the graphics card** (NVIDIA, AMD or Intel) when it can, instead of the processor. The first time, ORDO tries the card on a clip whose words it knows: it is used only when the words are right and it is quicker. When its memory is taken by the chat model, or when it stops in the middle, the processor goes on from there and nothing is lost. The memory is given back to the chat model as soon as the work is done. Recordings under a minute stay on the processor.
- ORDO says which one it uses, and why. To turn the card off or on: Customize workspace → *Documents and sound*, or `/gpu off` and `/gpu on` in cmd.

## 1.34.1 (2026-12-24)

- **"Transcribe this and add who talks" works on an attached recording**: the voices are told apart while it is transcribed, in one go. Before, it was written without them, and hearing them meant doing the whole recording again. Each voice has a number; it gets a name only when the recording says it, never a guess. A name is then written in the whole text at once, in Word too.
- **One line of progress**, not one for each percent.

## 1.34.0 (2026-12-24)

- **Deep search inside one website**: "search inside this site for…", "cherche dans le site…", "قلب داخل الموقع على…". ORDO uses the site's own search box and its map, opens the pages that fit, goes back, follows their links several levels down and through the "next" pages, until it finds or reaches a limit (25 pages, more if you ask). It answers with the page and the way to it, lists the PDF and Office files found, and leaves the best page open. It keeps to what the site asks of robots, and stops when the site says it is too much.

## 1.33.3 (2026-12-24)

- **YouTube is searched to the end, by what you ask**: "a song by The Weeknd with *less* in it" reads all the pages of the results (about 140 videos, not the first ten) and finds Timeless, Heartless and Less Than Zero. "Another song" is never one already played, and other versions of the same song count as the same one.
- **ORDO goes inside before it answers**: a page is seen whole, down to the part that loads while one scrolls, and what speaks of your request further down is read too; a web search opens more pages, follows their links about your question, and keeps the ones that answer best.
- **No more "I am now playing it" when nothing was done**: ORDO checks that a tool really ran, and does it if not.
- **Audio and video files up to 200 MB** (100 before). A big one is copied once into ORDO's folder, no longer sent again with each message.
- **Transcripts no longer stall** on a computer with 4 cores or less while the window is open: one core stays free.
- **Arabic is read by an Arabic voice**: an Arabic letter could be given to a French or English voice, which said nonsense. Now the text itself decides, and ORDO has its own natural Arabic voice (VoxCPM2), a man or a woman ("with a woman's voice"): 3.6 GB downloaded the first time, 8 GB of memory. Numbers, amounts and dates are read in words. It takes its time: without a graphics card, about four minutes for one minute of speech. Arabic videos have this voice too.
- **"Read this letter for me" is read aloud**: ORDO summed it up. The same for "lis-moi la lettre", "lis à voix haute", "fais un MP3 de ce texte" and "اقرأ لي". With another request in the same sentence ("read it for me and find the total"), it works on the document as before.

## 1.33.2 (2026-12-24)

- **Recordings in French, Arabic and Darija, in the same file too**: each sentence is written in the language it is said in, and ORDO tells which languages it heard. Before, it chose one language for the whole recording.
- **Much faster**: one hour of sound takes about a quarter of an hour on a computer with 4 cores, without a graphics card. Recordings now use fihrIA, the model of the voice notes (nothing more to download); ask for Voxtral by name if you want it, it is about ten times slower.

## 1.33.1 (2026-12-24)

- **Recordings are heard by Voxtral (Mistral AI) in place of Whisper**, which invented words: its Arabic version for Arabic and Darija, also mixed with French, and the general one for French. ORDO hears by itself which one is needed and downloads it once (3.2 or 3.6 GB). It is slower: without a graphics card, two to three minutes for one minute of sound. Where nobody speaks, nothing is written. Voice notes are as quick as before.
- **The shortcuts follow the theme**: the ORDO icon on the desktop and in the Start menu takes the colour of the theme too, when you change it and at each start. A shortcut with an icon that you chose yourself stays as it is; one pinned on the taskbar can keep its old picture until Windows draws it again.

## 1.33.0 (2026-12-24)

- **Longer and better videos**: ask for "a 5 minute video about …" (up to 15 minutes) or a detailed one. ORDO reads the web, plans the film scene by scene, writes each scene with its facts, puts real photos, and a natural voice tells the story over the music. Subtitles are in the video and in a file beside it; the sources are at the end. "Without a voice" and "without music" work too. In Arabic the voice is the one of Windows, if it is installed.
- **Recordings are heard by the big Whisper** (large-v3, 1.2 GB, downloaded once) in place of the turbo one: more exact, slower.
- **Who says what**: "transcribe this meeting and tell me who speaks" writes the name of the speaker (Speaker 1, Speaker 2…) before each line. A tool of about 140 MB, installed the first time.

## 1.32.0 (2026-12-24)

- **Transcribe your recordings: Arabic, French, English** (Spanish too): attach an audio or a video file, or type `ordo "transcribe meeting.mp3"` in cmd. A better speech model writes them now (Whisper large-v3-turbo, 0.8 GB, downloaded once, then offline); Darija still goes to the model made for it. You get the text with its times, and on request a Word file or subtitles (`srt`, `vtt`). Recordings up to 100 MB in the window, and up to six hours long. The **+** button now shows sound and video files.
- **Change a sound**: cut, remove a part, split, join, put music under a voice, convert, louder, faster, less noise, without silences, or take the sound out of a video. The first file is never changed.
- **Natural voices (Pocket TTS)**: "read this aloud", "make an MP3 of this text", in French, English, Spanish, German, Italian, Portuguese and Dutch, on your computer. Installed the first time you ask (about 250 MB, plus the voice). Arabic stays with the voice of Windows: Pocket TTS does not speak it.
- **Installs also under an Arabic user name**: what ORDO downloads by itself (Python, Docling, ffmpeg) can be unpacked in a folder with Arabic letters.
- **The theme changes the opening screen and the icon too**: all six colours, in the window and the taskbar.

## 1.31.4 (2026-12-24)

- **Auto-yes in cmd (`/yes`)**: ORDO runs the safe steps by itself — seeing which windows are open, opening a program, typing, searching — and only stops to ask before something that deletes, sends, pays, or runs a risky command. Turn it on with `/yes` (remembered), or start with `ordo --auto`; `/yes` again to stop.

## 1.31.3 (2026-12-24)

- **Word reports look cleaner**: the title and headings now keep their own style, so Word no longer swaps in its pale blue headings; a modern body font (Calibri; Arial for Arabic), steadier sizes and spacing. Arabic stays right-to-left.

## 1.31.2 (2026-12-24)

- **Slides: no word cut in two in a table**, a line chart only for years and dates (cars, phosphates and planes side by side are bars), no chart where two bars have the same name, and full stops between the sentences of a conclusion.
- **Programs of Windows**: when the model clicks before it has read the window, it now gets the window to go on with, not an error.

## 1.31.1 (2026-12-24)

- **"Open calculator and compute 125 * 48" opens Calculator** (terminal, Windows): a model of your computer now gets the tool for the windows of programs as soon as you name one (Calculator, Notepad, Paint, Word, Excel, a browser…) or ask which windows are open. Before, it only gave the answer. Keys such as `125*48=` work on every keyboard.
- **The 27 designs of presentations are now for the models of your computer too**: name one ("in bauhaus style") or let ORDO choose it from a clear subject (medicine, artificial intelligence, children, food, architecture…). All other subjects keep the green design.

## 1.31.0 (2026-12-23)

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

## 1.30.0 (2026-12-23)

- **ORDO starts in light mode**, with a light logo: a ring of fire around a light heart, in the window, on the opening screen and as the icon of the app. If you already use ORDO, it turns light once and keeps your colours. Dark: Settings (**Customize workspace**) → **dark**, and it is remembered, also by the opening screen.
- **About half the tokens with Claude, ChatGPT and Grok**: a presentation made from a file, then corrected, went from 339,000 tokens sent to 173,000 (ChatGPT) and from 349,000 to 187,000 (Claude). Most of it was the description of all 92 tools, sent again with every call. Now a request starts with about 20 tools, and the model fetches any other by its name when it needs it: no tool was taken away.
- **Long results come in parts**: the model gets the first part of a long document, table, page or output, and reads on, or looks for words in it, when it needs more. What it read long ago is shortened. Nothing is refused, and it can ask for up to about 100,000 tokens in one piece.
- **You see what an answer used**: the tokens are under each answer in the window (hold the mouse on them for the details) and in cmd, with the part that came from the provider's cache, which costs much less.
- Models of your computer are not touched by this: they get the same tools and data as before.
- **No more file name printed on top of a document**: the preview, the PDF and the Word export show only what is written in it, and a title only when the document has one. A letter never gets one.
- One logo instead of two while ORDO thinks.

## 1.29.0 (2026-12-23)

- **A new theme, Horizon**: a blue night sky with stars and the bright edge of a planet. In light mode the window is day under that sky, in dark mode it stays night. The ball, the logo in the window, the buttons and the opening screen turn blue with it. Settings (**Customize workspace**) → **Theme** → **Horizon**. Ember stays the theme at the start.
- Fixed: the small box of values on a chart was always brown; it now takes the colours of the theme.

## 1.28.0 (2026-12-23)

- **A new design and a new logo**: fire that fades to black, dark glass, and a molten ball that breathes when ORDO is ready, listens to your voice, and turns while it works. The logo is the O of ORDO: that ball, in eclipse. The terminal and the opening screen follow it. Light theme and the other accent colours are still in the settings.
- **`ordo` in cmd can use your other programs and online services**: ask in your words ("cut this video", "add it to my Notion", "make the logo in Inkscape"). It looks in a list of 542 (54 programs it drives by command, 32 command lines, more than 450 services, 183 of them with a direct connection), says what is missing, and can work in the window of any other Windows program. `/apps` shows them, `/key <service>` keeps the key of a service. It asks you before it runs a program, connects, sends or clicks.
- **More for `ordo` in cmd**: Python, long commands in the background, a plan shown with its steps, questions with a list of answers, ways of working it keeps and uses again (`/skills`), and search in your earlier conversations.
- **Presentations with real work in them** (Claude, ChatGPT, Grok): 27 new styles, comparisons, large figures, quotes, full-page photos and drawings, a part of an SVG drawing or a page as a picture. The model **sees the slides it made**, is told what looks thin (few slides, only text, titles that say nothing), and corrects them before you see them.
- **Claude, ChatGPT and Grok are no longer led like a small model**: no guessed file opened for them, no separate plan and reviewer. They read whole files, see pictures and pages, do the work instead of asking "shall I?", check it once with fresh eyes, and **remember what they read and made** when you write "make it better".
- **Limits on the size of your data are for local models only**: an online model gets whole documents, whole tables and the whole conversation (up to 400,000 characters in one result). What protects you stays for every model: your keys are never shown to it, ORDO asks before it deletes, runs or sends, and a file goes to a website only when you ask.
- **An old model says so**: "gpt-4o" is from 2024. The menu and cmd show the year and name a newer one that your key gives.
- Fixed: a file renamed to `.pptx` is no longer taken for a presentation, `create a spreadsheet` refuses that name, the text no longer appears several times when you scroll up in the Windows terminal, programs inside a Python environment (`vm`, `venv`) are not read as your files.

## 1.27.0 (2026-12-23)

- **All the tools with Claude, ChatGPT and Grok**: these models now have every tool of ORDO on every request (Excel, Word, PDF, PowerPoint, web, news, videos, map data, files…), instead of 6 to 30 chosen from the words of your message. Only the five small helpers made for local models stay out. They can go from one kind of work to another by themselves. The models of your computer keep a short list, because a long one confuses them.
- The list of tools makes each call to these models longer (about 20,000 tokens). It is always the same one, so the providers can take it from their cache at a lower price. Tools switched off in the settings are not sent.

## 1.26.1 (2026-12-23)

- **Fewer tools with Claude, ChatGPT and Grok**: five helpers made for the small models of a computer are not sent to them (acronym lookup, calculator, simple statistics, current time, the second "create document"). Nothing is lost: the date, the time and the meaning of the acronyms come with the request, they calculate with code, and Word reports are made as before. The models of your computer keep every tool.

## 1.26.0 (2026-12-23)

- **Claude, ChatGPT and Grok**: add your own API key (Settings → **AI models**, or `/key` in cmd) and choose their models in the model menu, next to those of your computer. Any other model of these providers can be written by its name.
- **No model is imposed or downloaded any more**: "Install the model" is gone, and `setup.bat` only installs the app. Take any model of Ollama, a GGUF file, or an API key. `qwen3.6:35b-a3b` stays as a tip for local use.
- ORDO never goes to an online model by itself: if Ollama is closed, it says so. The keys stay on your computer, out of reach of the model and of the commands it runs.

## 1.25.3 (2026-12-23)

- The big circle turns **faster while ORDO thinks, searches and works**, then slows down when it is ready.
- **Add a GGUF model** lists only the files still to add. A model that Ollama already has is no longer shown with a button: it is in the model menu. The same in cmd with `/gguf`.
- It recognises a model already in Ollama even if it was added under another name, or from its page on Hugging Face.

## 1.25.1 (2026-12-23)

- While ORDO thinks, searches or works, the ring stays **one big 3D circle** that turns. It no longer opens into a spiral.

## 1.25.0 (2026-12-23)

- **GGUF models**: in the model menu, **Add a GGUF model…** takes a `.gguf` file of your computer or its page on Hugging Face, and chooses it. The files in Downloads, Documents and LM Studio are listed. Models in several files, and models that see pictures (`mmproj` in the same folder), are added whole.
- **In cmd**: `/gguf` shows the models found, `/gguf C:\models\model.gguf` or `/gguf huggingface.co/...` adds one. `/model` has "+ Add a GGUF model" at the end.
- ORDO says it clearly when a file is not complete, is not a chat model, or does not fit on the disk or in the memory.
- The "Install the model" box no longer stays when you use another model.

## 1.24.4 (2026-12-23)

- **Voice in Darija**: « قاد ليا » (make me) is no longer read as « قال ليا » (he told me) when you ask for a file, a video...
- **"Use excel"** after a request makes the same thing in Excel (also Word, PDF, PowerPoint).
- When ORDO has a question, it is asked in your language, never in English inside an Arabic answer.

## 1.24.3 (2026-12-23)

- **"Extract tables from list.pdf to docx"** takes every table of every page. A list that goes on over many pages becomes one Word table, with its column names on each page.
- **"Extract tables from all pdfs to docx"** does all the PDF files of the folder, one Word file each. To Excel too.
- **"Convert list.pdf tables into Word"** is done at once, without long thinking, and the tables stay tables. In English, French and Arabic.
- Long PDF files are read exactly to the last page.
- Big downloads (voice, Docling) no longer stop when the site is slow.

## 1.24.2 (2026-12-23)

- **Column names are read in every list**: in Word, Excel and PDF, each value comes with the name of its column, also when a name holds a year ("الميزانية 2021"), when there is a letterhead above the list, when the list goes on over several pages, or when the names are at the top of the page.
- **"Split test.xslx by service into sheets" is done at once**, even with a typing mistake in the name of the file: ORDO knows the columns and no longer asks for them.
- **No more useless second file**: a column that is empty in your own file is not "corrected", and a column that is already there is never added twice.

## 1.24.1 (2026-12-23)

- **Arabic in cmd is written the right way**: names, sentences and tables were backwards (*دمحم*), because Windows draws every line from left to right. ORDO now puts them in reading order, also while you type. Numbers, dates and Latin words stay as they are. If a window ever shows it backwards: `/arabic`.

## 1.24.0 (2026-12-23)

- **PDF → Word now understands the document**: say *"convert this PDF to Word"*. Charts (bars, lines, pies) become **real Word charts** you can edit, with their data in a table; tables cut by two pages are joined and wrong totals are pointed out; titles and paragraphs are clean. French, Arabic and scanned PDF files.
- **Best of both**: Docling and measuring first, then your own model looks at the charts too when it sees pictures. A figure is kept only when both agree; figures that are not printed on the chart are marked ≈ and the original picture stays beside.
- Questions about a PDF (chat, Board, Work more) also see the data of its charts.
- Want an exact copy of the pages instead? Say *"with the same layout"*.

## 1.23.3 (2026-12-23)

- **"Docling could not read this file" is fixed**: on Windows this came for every PDF with an accent or Arabic letters in its name (*Procès-verbal.pdf*, *محضر.pdf*), in the chat, in cmd and on the Board.
- **Board and Work more**: a PDF is now read by Docling there too, so scanned PDF files can be asked about.

## 1.23.0 (2026-12-23)

- **Work more**: a switch under the chat box (`/workmore` in cmd), **off by default**. For Word, PowerPoint, PDF and videos, above all when you give a lot of data.
  1. ORDO reads all your files; the totals of the tables are calculated, not guessed.
  2. It writes in the chat what each page, slide or scene will say.
  3. It makes them one at a time: takes the data of that page, writes it, checks each figure against your files, reads it again and improves it, then goes to the next.
  4. It reads the whole, does again the pages that are weak, and only then makes the file.
  You see each step. It takes several times longer than the normal way. If a figure could not be found in your files, it tells you.

## 1.22.0 (2026-12-23)

- **Board**: a new tab beside the chat. Drop your Excel, Word, PDF, PowerPoint, pictures and recordings on it, paste links and texts, write notes, ideas,
  questions, claims, evidence and decisions, and join the cards with links that say how they go together (supports, contradicts, answers ...).
  - **Ask the cards**: the answer has a number after each sentence; click it to see the exact passage, and open the file at that page, slide or row.
    Choose some cards to ask only those. An answer can be put on the board: it tells you when one of its files has changed.
  - **Make** a Word report, a PowerPoint, a PDF, an Excel, a chart or a video from the cards you choose: the file comes back on the board, joined to them.
  - The chat fills it too: "make a mind map of the water programme", "put this file on the board".
  - Search inside the cards and their files, put in order, undo (Ctrl+Z), several boards, and `.canvas` files (JSON Canvas) in and out.
- **Photos**: "remove the background of this photo", "identity photo on white", "make this picture larger and sharper", crop, resize, black and white.
  It is done on your computer. The background remover (179 MB) is downloaded the first time only.

## 1.21.0 (2026-12-23)

- **A small box above each slide**: open a PowerPoint beside the chat and write what you want on one slide: "the five biggest services as
  a pie", "dark background", "make it 3 cards", "translate to French", "put a photo of olive trees", "add a slide after this one", "delete it". Only that slide
  changes, in the real PowerPoint file. ORDO reads your files or the web when the slide needs data; the paperclip gives it
  an Excel, a Word, a PDF or a picture. **Stop** while it works, **Undo** after. It works on your own PowerPoint too (a copy is made in *resultats*).
- The same from the chat and from cmd: "in ar.pptx, make the chart of slide 3 a pie".

## 1.20.0 (2026-12-23)

- **PowerPoint is made in the green design by itself**: cream pages, green cover, white and mint cards, large figures. Another colour ("in blue", "dark")
  only when you ask for it. The slide that closes always comes last.
- **A PowerPoint opens as real slides beside the chat**, one page for each slide, as it looks: texts, pictures, tables, charts and shapes, for the files
  ORDO makes and for yours. It opens when the file is made, changes when ORDO edits it, and **Present** shows it full screen.
  "Open in PowerPoint" opens the file itself.
- PowerPoint → PDF, one page for each slide: "convert it to PDF".

## 1.19.0 (2026-12-23)

- **No more "the prompt is longer than the context length"**: long requests are shortened by themselves, and shortened again if the model has less room.
- The calculator tools are always there in cmd. CSV files saved by Excel in Arabic (Windows alphabet) are read correctly.

## 1.18.0 (2026-12-22)

- **PDF files keep their layout, with [Docling](https://github.com/docling-project/docling)**, in the app and in cmd: titles, columns, tables with
  joined cells, pictures, and **scanned pages** in Arabic and French. "حول هاد PDF ل Word" gives a Word file that looks like the PDF and can be edited.
  Docling is downloaded once, the first time you use a PDF (about 0.8 GB, 4 GB free needed), then works without internet. Settings → Documents,
  or `/docling` in cmd.
- **The thinking stops when the work is done**: no more endless "Done. All good.".
- **New design for the data video**: deep green cover with your main figures, cream pages, white and mint cards, steps on a graduated line.
  The same design for PowerPoint when you ask for it: "PowerPoint in green".
- Letters are never printed with an empty sender or recipient.

## 1.17.0 (2026-12-22)

- **Your map data (GIS), kept for later**: attach CSV, Excel, GeoJSON, KML, KMZ, GPX, Shapefile (.zip) or GeoPackage. ORDO finds the coordinates
  (degrees, Moroccan Lambert, UTM), checks every line, tells you which it could not place, and saves a layer. Your file is never
  changed. Then ask: "how many schools within 10 km of this point", "add a place", "export it to KML".
- **PowerPoint has a new design**: light pages, large thin titles, blue figures, dots for percentages, steps, real PowerPoint charts. Dark if you ask.

## 1.16.0 (2026-12-22)

- **Music on every video**, in all 8 templates: the scenes change on its beat, texts, bars and figures come in on its beat, the drawings
  move with its low notes, and it ends with the video, whatever its length. "without music" / « بلا موسيقى » makes a silent one, and
  "remove the music" works on a video already made.
- **The figures template is new**: light slides, blue headings, embossed rings, glass cylinders, white cards, slides that turn.

## 1.15.0 (2026-12-22)

- **The news looks like a magazine**, in the video and in the newspaper PDF: tall headlines, large photos, light, dark and orange pages.
- **Photos of the articles**: the large photo of each article is looked for in its feed, its page, the site of the paper and Bing News.
  A story without any photo gets a page made of its headline.

## 1.14.0 (2026-12-22)

- **News as a video instead of the newspaper**: "news video of today", « دير ليا فيديو ديال الأخبار », or "put them in a video" after a search or a newspaper. Each news has its headline, photo, short summary, source and date. Say "reel" for a tall one for the phone.
- **The news are those of today**, in a search too, unless you name a period ("this week", "3 أيام", "hier"). If there is none today, ORDO says so and offers the last days.
- **Duplicate articles are removed before the newspaper and before the video.** ORDO now compares the whole articles, not only the titles, so the same story under another title is kept once, with the names of all its papers. Two towns or two different accidents stay two news. It tells you how many were removed.

## 1.13.0 (2026-12-22)

- **8 video templates, chosen from what you ask**: official, news, figures, social (vertical), heritage, step by step, invitation, and ORDO's own. "News video about…", "reel for Instagram", « فيديو تهنئة » each get their own design. Name one to force it, or say "use the news template" to change a video already made.
- **"Split this Excel into sheets by service" makes one Excel with one sheet per service**, at once and without changing your file. Before, it could make many separate files and then keep correcting work that was right.
- Fixed: a wrong "file was not made" when a file name has a space; `[2m` marks in the text in cmd.

## 1.12.0 (2026-12-22)

- **No more black windows when a model starts.** They came from an Ollama that an older ORDO had started without a hidden console. ORDO now finds it and starts it again hidden; the Ollama app is left alone.
- **`ordo` in cmd: the name, the model and the folder stay at the top of the window.** The mouse wheel, selecting and copying work as before.
- **`/models`: choose with the arrow keys** and Enter, no name to write. **`/normal`** leaves `/fast`.

## 1.11.1 (2026-12-22)

- **Data of Word and PDF files is no longer mixed**: forms, one card per person, several persons in one cell, tables in tables, titles above the columns, names of columns on two lines, tables cut by a page, empty cells. Each value comes with its name and its person, and the exact data from the file always follows the answer about a person.
- Old Word files (`.doc`) are read. Telephone numbers keep their first 0 when a table goes to Excel.

## 1.11.0 (2026-12-22)

- **ORDO searches before it reads**: ask who or what something is (a number, a name) and it finds the line in the file, or in all the files of the folder, with the names of the columns.
- New for the model: search in one file, words in any order, nearly the same (typing mistakes), a file outline, and reading a long document from a given place.

## 1.10.6 (2026-12-22)

- **Very long Word files are read** (tables of 10,000 lines and more, thousands of pictures): a table of 10,000 lines takes 0.5 s instead of 12 s and 7 times less memory. "Who is Q159421?" is looked for in the whole file, and the line found comes with the names of its columns

## 1.10.5 (2026-12-22)

- **Excel files of 10,000 lines and more, several at once**: every tool checked with 12,000 to 100,000 lines. Describing a file took 18 s, now about 1 s; files are joined even when their lines are in another order and the columns have other names
- Fixed: `edit_excel` took a column named `CIN`, `NOM` or `AGE` for a column letter and changed nothing or the wrong place; the last line could stay when lines were deleted; `0612…` lost its first 0

## 1.10.4 (2026-12-22)

- **`terminated` / "ORDO's engine stopped" is fixed.** An Excel file that claims to go down to the last row of Excel filled the memory. Such sheets are now cut to what they really hold, documents are read apart so that a damaged file cannot stop ORDO, and the terminal starts its engine again by itself

## 1.10.3 (2026-12-22)

- **Pictures in your PowerPoint files**: "add pictures to bilan.pptx", "put photo.jpg on slide 3", "change the picture of slide 2". Your own picture, or a free one found on the web (Wikimedia Commons, author and licence given). The text makes room, the design is kept
- New tool to find free pictures for reports and presentations; phone photos are no longer stretched or lying on their side

## 1.10.2 (2026-12-22)

- **No more black windows that open and close while ORDO works.** They came from the way ORDO started Ollama. Restart the computer once after installing
- A long wait on a slow computer (more than 5 minutes) no longer ends with "terminated"

## 1.10.1 (2026-12-22)

- **It does the work instead of saying "I have no access to your files"**: ORDO finds and opens the file you name ("the file gg", with or without .docx), looks for a reference such as EA37823 in it, and makes the Word or PDF file asked for, in the language asked for
- Works with **any Ollama model**, also those without tool calling. ORDO never says that a file was made when it was not

## 1.10.0 (2026-12-22)

- **The newspaper PDF is the one of today**: it no longer takes the whole week by itself. Name a period ("this week", "3 أيام", "hier") to get another one
- **By itself, at a given time**: "make the newspaper PDF every morning at 8", "كل صباح…", "chaque lundi…" (Setup version)
- **Read aloud**: a text or a document with the voices of Windows, also saved as a sound file
- **Compare two versions** of a Word, PDF or text document, word by word, with a Word table of the differences
- **ORDO in the terminal**: type `ordo` in any folder. Organize, rename, find duplicates, zip, convert many files at once, replace a text in all Word / Excel / text files, resize pictures, read scans and audio, edit code, run commands, and all the tools of the app. It shows the exact list and asks before deleting, moving or running anything; `/undo` puts the folder back

## 1.9.0 (2026-12-22)

- **Web, much more capable and faster**: ten clear tools instead of one. Search that reads the pages by itself, several pages read at once, whole forms and several actions in one step, tabs, click by words, drag, upload, video controls, page saved as PDF or picture; all in the side panel. It asks before paying, sending or deleting
- **Web to Excel**: tables, lists, comments, contacts, pictures, details of a page or only the fields you name, over several pages
- **YouTube**: search, play, video details with comments, transcript, to Excel ("extract video details and 5 comments … in excel" is one step)
- **Live information**: weather, exchange rates, prayer times, places, Wikipedia
- Clear orders ("open hespress.com", "scroll down", "play … on youtube") are done at once, without a planning step; smaller models get fewer, better matched tools

## 1.8.6 (2026-12-22)

- Voice in **Darija**: a new speech model made in Morocco (fihrIA-ASR 1.7B) writes Darija mixed with French and English, and Arabic, French and English. It is downloaded once (1.6 GB) at the first voice note, then works without internet

## 1.8.5 (2026-12-22)

- Microphone: the level shows while you speak, the microphone can be chosen, and ORDO says exactly why it does not work, with a button to the Windows settings; quiet recordings are made louder; Arabic and French speech is recognised in its own language (it was heard as English)

## 1.8.4 (2026-12-22)

- News: the news sites and classifier of Delon, inside ORDO. Ask for the news of any subject or period (*"أخبار هذا الأسبوع"*), read an article, get the list in Excel, or get the newspaper as a PDF with photos; sites can be added, removed and checked

## 1.8.0 (2026-12-21)

- New look: sand, brown and orange, a new logo and a splash screen; the main page shows a 3D ring that turns slowly at rest, and opens, speeds up and slows down while ORDO thinks
- Liquid charts: key figures, periods, comparison with the period before, ranking and shares; dashboards from your data or an Excel file
- Browser control: ORDO searches the web, opens pages, clicks, fills and downloads, in its own window; it asks before paying, sending or deleting
- Videos: animated MP4 videos made from your figures, charts and pictures
