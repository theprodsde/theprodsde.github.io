import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { basename, dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";

const root = resolve("out");
const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".woff2", "font/woff2"],
]);

async function readExport(filePath) {
  try {
    return await readFile(filePath);
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
    const segment = /^(__next\.[^.]+)\.(.+)\.txt$/.exec(basename(filePath));
    if (!segment || segment[2].split(".").some((part) => !part)) throw error;
    // Next 16.3 exports Windows segment separators as directories rather than dots.
    return readFile(resolve(dirname(filePath), segment[1], ...segment[2].split(".")) + ".txt");
  }
}

async function handleRequest(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch (error) {
    if (error instanceof URIError) {
      response.writeHead(400).end();
      return;
    }
    throw error;
  }

  let filePath = resolve(root, `.${pathname}`);
  const relativePath = relative(root, filePath);
  if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    response.writeHead(403).end();
    return;
  }

  try {
    if (!/^__next\..+\.txt$/.test(basename(filePath)) && (await stat(filePath)).isDirectory()) {
      filePath = resolve(filePath, "index.html");
    }
    const contents = await readExport(filePath);
    response.writeHead(200, {
      "Content-Type": contentTypes.get(extname(filePath)) ?? "application/octet-stream",
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      response.writeHead(404).end();
      return;
    }
    throw error;
  }
}

const port = Number(process.env.PORT ?? 3002);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new RangeError("PORT must be an integer between 1 and 65535.");
}

const server = createServer((request, response) => {
  void handleRequest(request, response).catch((error) => {
    console.error("Static test server failed to serve a request.", error);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving production export from ${root} at http://127.0.0.1:${port}`);
});
