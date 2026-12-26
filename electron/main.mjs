/** IDARA.exe: the desktop app, or the hidden engine of "ordo" in a terminal (cli/ordo.mjs starts it). */
await import(process.env.ORDO_TERMINAL === "1" ? "./engine.mjs" : "./desktop.mjs");
