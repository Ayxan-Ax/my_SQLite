import { readCsv, writeCsv, Row } from "./csv";
import { basename } from "path";
import { BTree } from "./structures/BTree";

export class MySqliteRequest {
  private action: "select" | "insert" | "update" | "delete" = "select";
  private table = "";
  private columns: string[] = [];
  private filters: [string, string][] = [];
  private data: Row = {};
  private joined?: [string,string,string];
  private order?: [string, "ASC" | "DESC"];
  private indexed = "";

  index(column: string) {
    this.indexed = column;
    return this;
  }

  order_by(column: string, direction: "ASC" | "DESC" = "ASC") {
    this.order = [column, direction];
    return this;
  }

  from(path: string) {
    this.table = path;
    return this;
  }

  select(...columns: string[]) {
    this.columns = columns;
    return this;
  }

  where(column: string, value: string) {
    this.filters.push([column, value]);
    return this;
  }

  insert(path: string) {
    this.action = "insert";
    return this.from(path);
  }

  values(data: Row) {
    this.data = data;
    return this;
  }

  update(path: string) {
    this.action = "update";
    return this.from(path);
  }

  set(column: string, value: string) {
    this.data[column] = value;
    return this;
  }

  delete() {
    this.action = "delete";
    return this;
  }

  join(column: string,path:string,otherColumn:string){
    this.joined = [column,path,otherColumn];
    return this;

  }

  run(): Row[] {
    const { header, rows } = readCsv(this.table);
    const match = (row: Row) => this.filters.every(([c, v]) => row[c] === v);

if (this.action === "select") {
  let result = rows;
  const key = this.filters.find(([c]) => c === this.indexed);
  if (key && header.includes(key[0])) {
    const tree = new BTree();
    rows.forEach((row, i) => tree.insert(row[key[0]], i));
    result = tree.search(key[1]).map((i) => rows[i]);
  }
  let allCols = header;

  if (this.joined) {
    const [column, path, otherColumn] = this.joined;
    const other = readCsv(path);
    const name = (k: string) => (header.includes(k) ? `${basename(path, ".csv")}.${k}` : k);

    result = rows.flatMap((row) =>
      other.rows
        .filter((o) => o[otherColumn] === row[column])
        .map((o) => ({ ...row, ...Object.fromEntries(other.header.map((k) => [name(k), o[k]])) }))
    );
    allCols = [...header, ...other.header.map(name)];
  }

  const cols = this.columns.length ? this.columns : allCols;
  const found = result.filter(match);

  if (this.order) {
    const [col, dir] = this.order;
    const sign = dir === "ASC" ? 1 : -1;
    found.sort((a, b) => {
       const diff = Number(a[col]) - Number(b[col]);
        return sign * (Number.isNaN(diff) ? a[col].localeCompare(b[col]) : diff);
    });
  }

return found.map((row) => Object.fromEntries(cols.map((c) => [c, row[c]])));
}

    if (this.action !== "insert" && !this.filters.length) {
      throw new Error("update/delete üçün where lazımdır");
    }

    let result = rows;
    if (this.action === "insert") result = [...rows, this.data];
    if (this.action === "update") result = rows.map((r) => (match(r) ? { ...r, ...this.data } : r));
    if (this.action === "delete") result = rows.filter((r) => !match(r));

    writeCsv(this.table, header, result);
    return [];
  }
}