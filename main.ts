// Trie-Indexed Dotted CSV: flatten nested JSON objects to dotted columns.
// A key-path trie caches each column id once, so repeated row shapes never
// rebuild dotted strings. Null still names its column; arrays stay compact
// JSON; quoting happens only for comma, quote, LF or CR.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const colMap = new Map();
const colNames = [];
const root = { path: "", colId: -1, children: null };
const ids = [];
const vals = [];

function colId(node) {
  if (node.colId < 0) {
    let id = colMap.get(node.path);
    if (id === undefined) {
      id = colNames.length;
      colNames.push(node.path);
      colMap.set(node.path, id);
    }
    node.colId = id;
  }
  return node.colId;
}

function esc(s) {
  let quote = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 34) return '"' + s.replaceAll('"', '""') + '"';
    if (c === 44 || c === 10 || c === 13) quote = true;
  }
  return quote ? '"' + s + '"' : s;
}

function flatten(obj, parent) {
  const keys = Object.keys(obj);
  let children = parent.children;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    if (children === null) {
      children = new Map();
      parent.children = children;
    }
    let child = children.get(k);
    if (child === undefined) {
      child = {
        path: parent === root ? k : parent.path + "." + k,
        colId: -1,
        children: null,
      };
      children.set(k, child);
    }
    if (v === null) {
      ids.push(colId(child));
      vals.push("");
    } else if (typeof v === "object") {
      if (Array.isArray(v)) {
        ids.push(colId(child));
        vals.push(esc(JSON.stringify(v)));
      } else {
        flatten(v, child);
      }
    } else if (typeof v === "string") {
      ids.push(colId(child));
      vals.push(esc(v));
    } else {
      ids.push(colId(child));
      vals.push(String(v));
    }
  }
}

const name = readdirSync("/input")[0];
const rows = JSON.parse(readFileSync("/input/" + name, "utf8"));
mkdirSync("/output", { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";

if (rows.length === 0) {
  writeFileSync("/output/" + outName, "\n");
} else {
  const offsets = new Int32Array(rows.length + 1);
  for (let r = 0; r < rows.length; r++) {
    flatten(rows[r], root);
    offsets[r + 1] = ids.length;
  }
  const nCols = colNames.length;
  const order = colNames.map((_, i) => i);
  order.sort((a, b) => (colNames[a] < colNames[b] ? -1 : colNames[a] > colNames[b] ? 1 : 0));
  const rank = new Int32Array(nCols);
  for (let i = 0; i < nCols; i++) rank[order[i]] = i;

  const parts = [order.map((i) => esc(colNames[i])).join(",") + "\n"];
  const cells = new Array(nCols);
  const line = new Array(nCols);
  for (let r = 0; r < rows.length; r++) {
    for (let i = offsets[r]; i < offsets[r + 1]; i++) {
      cells[rank[ids[i]]] = vals[i];
    }
    for (let c = 0; c < nCols; c++) {
      line[c] = cells[c] === undefined ? "" : cells[c];
      cells[c] = undefined;
    }
    parts.push(line.join(",") + "\n");
  }
  writeFileSync("/output/" + outName, parts.join(""));
}
