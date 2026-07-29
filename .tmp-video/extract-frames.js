const fs = require("fs");
const path = require("path");

const src = process.argv[2];
const out = process.argv[3];
const j = JSON.parse(fs.readFileSync(src, "utf8"));

function findFrames(node, depth = 0) {
  if (!node || depth > 6) return null;
  if (Array.isArray(node) && node[0]?.data && node[0]?.t != null) return node;
  if (typeof node !== "object") return null;
  for (const v of Object.values(node)) {
    const hit = findFrames(v, depth + 1);
    if (hit) return hit;
  }
  return null;
}

const arr = findFrames(j) || [];
console.log("count", arr.length);
for (const f of arr) {
  const m = String(f.data).match(/^data:image\/(png|jpeg);base64,(.+)$/);
  if (!m) {
    console.log("bad", f.t);
    continue;
  }
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const name = `t-${String(f.t).replace(".", "p")}.${ext}`;
  const buf = Buffer.from(m[2], "base64");
  fs.writeFileSync(path.join(out, name), buf);
  console.log("wrote", name, buf.length);
}
