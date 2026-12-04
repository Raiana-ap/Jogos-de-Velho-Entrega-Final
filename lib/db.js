import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { popularBanco } from "@/lib/dados-iniciais";

const caminho = process.env.DATABASE_PATH || "data/jogos-de-velho.db";
fs.mkdirSync(path.dirname(caminho), { recursive: true });

const db = new Database(caminho);
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf-8");
db.exec(schema);
popularBanco(db);

export default db;
