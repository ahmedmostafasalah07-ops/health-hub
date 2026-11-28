const { app, BrowserWindow, shell } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");

const WWW_DIR = path.join(__dirname, "www");
const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

let localServer = null;
let mainWindow = null;

function startStaticServer() {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = (req.url || "/").split("?")[0];
            let safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
            if (safePath === "/" || safePath === "\\" || safePath === "") {
                safePath = "index.html";
            }
            let fullPath = path.join(WWW_DIR, safePath);
            if (!fullPath.startsWith(WWW_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
                fullPath = path.join(WWW_DIR, "index.html");
            }
            const ext = path.extname(fullPath).toLowerCase();
            res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
            fs.createReadStream(fullPath).pipe(res);
        });

        server.on("error", () => {
            // Fallback to any free local port if 45781 is in use
            server.listen(0, "127.0.0.1", () => resolve(server));
        });

        server.listen(45781, "127.0.0.1", () => resolve(server));
    });
}

async function createWindow() {
    localServer = await startStaticServer();
    const port = localServer.address().port;

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 820,
        minWidth: 420,
        minHeight: 640,
        title: "Health Hub",
        icon: path.join(__dirname, "icon.ico"),
        backgroundColor: "#06161B",
        autoHideMenuBar: true,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.setMenuBarVisibility(false);

    // Open external links (Google Maps, WhatsApp, tel:) in the system browser/app
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        if (/^(https?:|tel:|mailto:)/i.test(url) && !url.startsWith("http://127.0.0.1")) {
            shell.openExternal(url);
            return { action: "deny" };
        }
        return { action: "allow" };
    });

    mainWindow.webContents.on("will-navigate", (event, url) => {
        if (!url.startsWith("http://127.0.0.1")) {
            event.preventDefault();
            shell.openExternal(url);
        }
    });

    mainWindow.loadURL("http://127.0.0.1:" + port + "/");

    mainWindow.on("closed", () => {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (localServer) localServer.close();
    if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
