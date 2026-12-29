import { MySqliteRequest } from "./MySqliteRequest";

const result = new MySqliteRequest()
  .from("data/students.csv")
  .select("name", "city")
  .where("grade", "A")
  .run();

console.table(result);

const file = "data/students.csv";
const show = () => console.table(new MySqliteRequest().from(file).run());

new MySqliteRequest().insert(file).values({ name: "Dan", grade: "C", city: "Baku" }).run();
show();

new MySqliteRequest().update(file).set("grade", "A").where("name", "Dan").run();
show();

new MySqliteRequest().delete().from(file).where("name", "Dan").run();
show();