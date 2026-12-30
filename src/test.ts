import { MySqliteRequest } from "./MySqliteRequest";

const result = new MySqliteRequest()
  .from("data/students.csv")
  .select("name", "city")
  .where("grade", "A")
  .run();

console.table(result);

const file = "data/students.csv";
const show = () => console.table(new MySqliteRequest().from(file).run());

console.table(
  new MySqliteRequest()
    .from("data/students.csv")
    .select("name", "course_name")
    .join("course_id", "data/courses.csv", "id")
    .where("grade", "A")
    .run()
);

console.table(
  new MySqliteRequest()
    .from("data/students.csv")
    .select("name", "city")
    .order_by("name", "DESC")
    .run()
);