import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import handler from "./api/incident-atlas.mjs";
createServer(async (req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  if (path === "/api/incident-atlas") {
    let raw = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 100000) {
        res.writeHead(413);
        return res.end();
      }
    }
    try {
      req.body = JSON.parse(raw || "null");
    } catch {
      res.writeHead(400);
      return res.end();
    }
    res.status = (n) => {
      res.statusCode = n;
      return res;
    };
    res.json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    return handler(req, res);
  }
  if (
    ![
      "/index.html",
      "/style.css",
      "/app.mjs",
      "/ui.mjs",
      "/engine.mjs",
    ].includes(path)
  ) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    "Content-Type",
    path.endsWith("mjs")
      ? "text/javascript"
      : path.endsWith("css")
        ? "text/css"
        : "text/html",
  );
  res.end(await readFile(new URL("." + path, import.meta.url)));
}).listen(Number(process.env.PORT || 3000), "127.0.0.1");
