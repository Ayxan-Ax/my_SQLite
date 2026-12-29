import { MySqliteRequest } from "./MySqliteRequest";

const result = new MySqliteRequest()
  .from("data/students.csv")
  .select("name", "city")
  .where("grade", "A")
  .run();

console.table(result);