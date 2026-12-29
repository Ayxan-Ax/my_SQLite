import { setTraceSigInt } from "node:util";
import { readCsv, Row } from "./csv";

export class MySqliteRequest{
    private table = "";
    private columns: string[] = [];
    private filters: [string,string][] = [];

    from(path: string){
        this.table = path;
        return this;
    }

    select(...columns: string[]){
        this.columns = columns;
        return this;
    }

    where(columns: string, value: string){
        this.filters.push([columns,value]);
        return this;
    }

    run(): Row[] {
        const {header,rows} = readCsv(this.table);
        const cols = this.columns.length ? this.columns : header

         return rows
      .filter((row) => this.filters.every(([c, v]) => row[c] === v))
      .map((row) => Object.fromEntries(cols.map((c) => [c, row[c]])));
    }

}