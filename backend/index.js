import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import pdfParse from "pdf-parse";
import { parse as csvParse } from "csv-parse";
import { fileURLToPath } from "url";
import { OpenAI } from "openai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: path.join(__dirname, "uploads") });

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get("/health", (req, res) => res.json({ ok: true }));

app.post("/api/parse", upload.array("files"), async (req, res) => {
  try {
    const files = req.files || [];
    if (!files.length)
      return res.status(400).json({ error: "No files uploaded" });

    const allText = [];

    for (const f of files) {
      const full = path.join(__dirname, f.path);
      const ext = (f.originalname.split(".").pop() || "").toLowerCase();
      if (ext === "pdf") {
        const data = await pdfParse(fs.readFileSync(full));
        allText.push(data.text);
      } else if (ext === "csv") {
        const csv = await readCsv(full);
        allText.push(csv);
      } else if (ext === "txt") {
        allText.push(fs.readFileSync(full, "utf8"));
      }
      fs.unlink(full, () => {});
    }

    const joined = allText.join("\n\n");

    let transactions = [];
    if (openai) {
      const system =
        "You extract bank transactions as JSON array with fields: date (YYYY-MM-DD), amount (number, negative for expenses), description, merchant, category (one of: Groceries, Utilities, Food & Drink, Transport, Entertainment, Housing, Salary, Investments, Transfers, Other). Ensure valid JSON only.";
      const user = `Bank statement content:\n\n${truncate(
        joined,
        12000
      )}\n\nReturn JSON only.`;
      const resp = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0,
      });
      const text = resp.choices?.[0]?.message?.content || "[]";
      transactions = safeJson(text);
    } else {
      transactions = heuristicParse(joined);
    }

    return res.json({ transactions });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to parse" });
  }
});

function readCsv(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(filePath)
      .pipe(csvParse({ columns: true, skip_empty_lines: true }))
      .on("data", (row) => rows.push(row))
      .on("end", () =>
        resolve(rows.map((r) => Object.values(r).join(" ")).join("\n"))
      )
      .on("error", reject);
  });
}

function truncate(str, max) {
  return str.length > max ? str.slice(0, max) : str;
}

function safeJson(text) {
  try {
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return [];
  }
}

function heuristicParse(text) {
  const lines = text.split(/\r?\n/);
  const tx = [];
  for (const line of lines) {
    const m = line.match(/(\d{4}-\d{2}-\d{2})\s+(.+?)\s+(-?\d+[\.,]?\d*)/);
    if (m) {
      const amount = parseFloat(m[3].replace(",", ""));
      tx.push({
        date: m[1],
        description: m[2],
        merchant: m[2],
        amount,
        category: amount >= 0 ? "Salary" : "Other",
      });
    }
  }
  return tx;
}

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`API listening on http://localhost:${port}`)
);
