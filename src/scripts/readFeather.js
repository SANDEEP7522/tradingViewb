import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { tableFromIPC } from "apache-arrow";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, "../../2026-06-19-index-nfo-data.feather");

const file = fs.readFileSync(filePath);

const table = tableFromIPC(file);

console.log("Total Rows:", table.numRows);

console.log("\nColumns:");
table.schema.fields.forEach((field) => {
    console.log(`  ${field.name} (${field.type})`);
});

console.log("\nFirst row:");
console.log(table.get(0)?.toJSON());
