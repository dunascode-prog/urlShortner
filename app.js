import express from "express";
import pg from "pg";
import dotenv from "dotenv";
import { encode } from "./base62encoder.js";
import { generateId } from "./snowflakeIdGenerator.js";

dotenv.config();

const { Pool } = pg;

const connect = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

try {
  const dbResponse = await connect.query("");
  console.log("connected");
} catch (err) {
  console.log(err);
}
const app = express();
app.use(express.json());

const cache = new Map();

app.post("/shorten", async (req, res) => {
  const idp = generateId();
  const fin = encode(idp);
  try {
    const { longUrl } = req.body;
    cache.set(fin, { url: longUrl, expiresIn: Date.now() + 6000 });
    console.log(cache);
    await connect.query(
      `INSERT INTO urlStore(id, longurl)
                        VALUES($1, $2)`,
      [fin, longUrl],
    );

    return res.status(200).json({
      shortUrl: `http://localhost:${process.env.SERVER_PORT}/${fin}`,
    });
  } catch (err) {
    console.log(err);
  }
});
app.get("/", (req, res) => {
  res.send("server connected.....");
});
app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const { url } = cache.get(code);
  console.log(url);
  if (!url) {
    const longUrl = await connect.query(
      `SELECT longUrl
      FROM urlstore
      WHERE id = $1`,
      [code],
    );
    if (!longUrl.rows[0].longurl) {
      return res.status(400).json({
        status: "failed",
        message: "URL doesn't exist",
      });
    }
  }

  res.redirect(302, `${url || longUrl.rows[0].longurl}`);
});
app.listen(process.env.SERVER_PORT, () =>
  console.log(`running on ${process.env.SERVER_PORT}`),
);
