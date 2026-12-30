import { createInterface } from "readline";
import { readdirSync } from "fs";
import { MySqliteRequest } from "./MySqliteRequest";
import { readCsv } from "./csv";
import { Trie } from "./structures/Trie";
import { ReverseIndex } from "./structures/ReverseIndex";

const trie = new Trie();
for (const file of readdirSync("data")) {
  trie.insert(file);
  readCsv(`data/${file}`).rows.forEach((r) => Object.values(r).forEach((v) => trie.insert(v)));
}

const unquote = (v: string) => v.trim().replace(/^(['"])(.*)\1$/, "$2");

function addWhere(req: MySqliteRequest, text?: string) {
  for (const part of text?.split(/\s+AND\s+/i) ?? []) {
    const m = part.match(/^(\w+)\s*=\s*(.+)$/);
    if (!m) throw new Error("WHERE forması: sütun = dəyər");
    req.where(m[1], unquote(m[2]));
  }
  return req;
}

function execute(input: string) {
  const req = new MySqliteRequest();
  let m: RegExpMatchArray | null;

  if (input === ".tables") return console.log(readdirSync("data").join("\n"));

  if ((m = input.match(/^\.search\s+(\S+)\s+(.+)$/))) {
    return console.table(new ReverseIndex(readCsv(`data/${m[1]}`).rows).search(m[2]));
  }

  if ((m = input.match(/^SELECT\s+(.+?)\s+FROM\s+(\S+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?$/i))) {
    const [, cols, file, where, order, dir] = m;
    req.from(`data/${file}`);
    if (cols !== "*") req.select(...cols.split(",").map((c) => c.trim()));
    if (order) req.order_by(order, dir?.toUpperCase() === "DESC" ? "DESC" : "ASC");
    return console.table(addWhere(req, where).run());
  }

  if ((m = input.match(/^INSERT\s+INTO\s+(\S+)\s+VALUES\s*\((.*)\)$/i))) {
    const path = `data/${m[1]}`;
    const { header } = readCsv(path);
    const values = m[2].split(",").map(unquote);
    if (values.length !== header.length) throw new Error(`${header.length} dəyər lazımdır`);
    req.insert(path).values(Object.fromEntries(header.map((k, i) => [k, values[i]]))).run();
    return console.log("OK");
  }

  if ((m = input.match(/^UPDATE\s+(\S+)\s+SET\s+(\w+)\s*=\s*(.+?)(?:\s+WHERE\s+(.+))?$/i))) {
    addWhere(req.update(`data/${m[1]}`).set(m[2], unquote(m[3])), m[4]).run();
    return console.log("OK");
  }

  if ((m = input.match(/^DELETE\s+FROM\s+(\S+)(?:\s+WHERE\s+(.+))?$/i))) {
    addWhere(req.delete().from(`data/${m[1]}`), m[2]).run();
    return console.log("OK");
  }

  console.log("Naməlum əmr");
}

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "my_sqlite> ",
  completer: (line: string): [string[], string] => {
    const last = line.split(" ").pop()!;
    return [trie.autocomplete(last), last];
  },
});

rl.on("line", (line) => {
  const input = line.trim().replace(/;$/, "");
  if (input === ".quit") return rl.close();
  try {
    if (input) execute(input);
  } catch (e) {
    console.log("Xəta:", (e as Error).message);
  }
  rl.prompt();
});

rl.prompt();