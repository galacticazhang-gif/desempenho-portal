import { openAppDatabase } from "../src/lib/db";
import { defaultContentFolders, importFromFolders } from "../src/lib/import-content";
import { seedSampleComments } from "../src/lib/seed";

const db = openAppDatabase();
const report = importFromFolders(db, defaultContentFolders());
seedSampleComments(db);

if (!report.applied) {
  console.error("Import failed. No changes were written.");
  for (const error of report.errors) {
    console.error(`  ${error.file || "import"}: ${error.message}`);
  }
  process.exit(1);
}

console.log("Desempenho import");
for (const row of report.rows) {
  const relative = row.file.replace(`${process.cwd()}/`, "");
  console.log(`  ${row.action.padEnd(10)} ${row.kind.padEnd(12)} v${row.version}  ${relative}`);
}
console.log(
  `\n${report.created} created, ${report.updated} updated, ${report.unchanged} unchanged.`,
);
console.log("Comments already on these items were left in place.");
