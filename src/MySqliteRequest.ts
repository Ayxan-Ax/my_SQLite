import { readCsv, writeCsv, Row } from "./csv";

export class MySqliteRequest {
  private action: "select" | "insert" | "update" | "delete" = "select";
  private table = "";
  private columns: string[] = [];
  private filters: [string, string][] = [];
  private data: Row = {};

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

  run(): Row[] {
    const { header, rows } = readCsv(this.table);
    const match = (row: Row) => this.filters.every(([c, v]) => row[c] === v);

    if (this.action === "select") {
      const cols = this.columns.length ? this.columns : header;
      return rows.filter(match).map((row) => Object.fromEntries(cols.map((c) => [c, row[c]])));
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