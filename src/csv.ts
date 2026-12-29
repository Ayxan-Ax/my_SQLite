import { readFileSync , writeFileSync} from 'fs'


export type Row = Record<string,string>;

function parseLine(line: string): string[] {

    const cells: string[] = [];
    let cell = ""
    let quated = false

    for(let i=0;i<line.length;i++){
        const ch = line[i];
        if(ch === '"'){
            if(quated&& line[i+1]=== '"'){
                cell += line[++i]
            }
            else quated = !quated;

        }else if (ch === "," && !quated){
            cells.push(cell)
            cell="";
        }else cell += ch
    }
    return [...cells, cell]

}

export function readCsv(path: string){
    const [first, ...lines] = readFileSync(path, "utf8").trim().split(/\r?\n/)
    const header = parseLine(first);
    const rows: Row[] = lines.map((line)=>{
        const cells = parseLine(line);
        return Object.fromEntries(header.map((key,i)=> [key,cells[i] ?? ""]));
    })
    return{header,rows};
}

export function writeCsv(path: string, header: string[], rows: Row[]) {
  const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = [header, ...rows.map((row) => header.map((k) => row[k] ?? ""))];
  writeFileSync(path, lines.map((l) => l.map(escape).join(",")).join("\n") + "\n");
}