const { app, BrowserWindow, shell } = require("electron");
const http = require("node:http");
const path = require("node:path");

const appDirectory = path.join(__dirname, "app");
let nextApp;
let server;
let mainWindow;
let localOrigin;

async function startLocalServer() {
  // The client bundle receives NEXT_PUBLIC_* values at build time. This runtime
  // value also keeps the same default available to server-rendered routes.
  process.env.NEXT_PUBLIC_API_BASE ??= "http://localhost:3001/api/v1";

  nextApp = require("next")({ dev: false, dir: appDirectory });
  await nextApp.prepare();

  server = http.createServer(nextApp.getRequestHandler());
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  localOrigin = `http://127.0.0.1:${address.port}`;
  return localOrigin;
}

function openExternal(url) {
  try {
    const parsed = new URL(url);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
      void shell.openExternal(url);
    }
  } catch {
    // Ignore malformed or unsupported URLs.
  }
}

function createWindow(origin) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url === origin || url.startsWith(`${origin}/`)) return;
    event.preventDefault();
    openExternal(url);
  });

  void mainWindow.loadURL(origin);
}

app.whenReady().then(async () => {
  try {
    const origin = await startLocalServer();
    createWindow(origin);
  } catch (error) {
    console.error("Unable to start CodeMentor:", error);
    app.quit();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0 && localOrigin) {
      createWindow(localOrigin);
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (server) server.close();
});
