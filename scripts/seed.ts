import { getDb } from "../lib/db";

const db = getDb();
const counts = {
  users: (db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }).count,
  sites: (db.prepare("SELECT COUNT(*) AS count FROM sites").get() as { count: number }).count,
  programs: (db.prepare("SELECT COUNT(*) AS count FROM programs").get() as { count: number }).count,
  submissions: (db.prepare("SELECT COUNT(*) AS count FROM submissions").get() as { count: number }).count,
};
console.log("Northbridge demo database is ready.");
console.log(counts);
