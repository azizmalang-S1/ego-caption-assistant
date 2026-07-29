const http = require("http");
const fs = require("fs");
const path = require("path");

const root = process.argv[2];
const video = process.argv[3];
const port = Number(process.argv[4] || 8766);

const server = http.createServer((req, res) => {
  const p = decodeURIComponent((req.url || "/").split("?")[0]);

  if (p === "/" || p === "/viewer.html") {
    res.writeHead(200, { "Content-Type": "text/html" });
    fs.createReadStream(path.join(root, "viewer.html")).pipe(res);
    return;
  }

  if (p === "/clip.mp4") {
    const st = fs.statSync(video);
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d+)-(\d*)/.exec(range);
      const start = Number(m[1]);
      const end = m[2] ? Number(m[2]) : st.size - 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${st.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Content-Type": "video/mp4",
      });
      fs.createReadStream(video, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      "Content-Length": st.size,
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
    });
    fs.createReadStream(video).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end("missing");
});

server.listen(port, "127.0.0.1", () => {
  console.log(`ready on ${port}`);
});
