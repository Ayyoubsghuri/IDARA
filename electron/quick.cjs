// Bridge of the small window: the selected text comes in, the result goes back.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("quick", {
  onText: (cb) => ipcRenderer.on("quick:text", (_e, text) => cb(String(text))),
  hide: () => ipcRenderer.send("quick:hide"),
  copy: (text) => ipcRenderer.send("quick:copy", String(text)),
  put: (text) => ipcRenderer.invoke("quick:put", String(text)),
  open: (text) => ipcRenderer.send("quick:open", String(text)),
  size: (high) => ipcRenderer.send("quick:size", Number(high)),
  link: (url) => ipcRenderer.send("quick:link", String(url)),
  file: (path) => ipcRenderer.send("quick:file", String(path)),
  canPut: process.platform === "win32",
});
