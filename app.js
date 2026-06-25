import express from "express";
import pg from "pg";
import dotenv from "dotenv";
import { encode } from "./base62encoder.js";
import { generateId } from "./snowflakeIdGenerator.js";
import { createClient } from "redis";

dotenv.config();

const { Pool } = pg;
const redisClient = createClient({
  url: "redis://localhost:6379",
});

redisClient.on("error", (err) => {
  console.log("Redis client creation failed", err);
});

try {
  await redisClient.connect();
} catch (err) {
  console.log("redis connection error");
}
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

app.post("/shorten", async (req, res) => {
  const idp = generateId();
  const fin = encode(idp);
  try {
    const { longUrl } = req.body;
    await redisClient.set(fin, longUrl, { EX: 3000 });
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

app.get("/retrieveCache", async (req, res) => {
  const keys = await redisClient.keys("*");
  let array = [];
  for (const key of keys) {
    array.push(await redisClient.get(key));
  }
  return res.status(200).json({
    res: array,
  });
});
app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const url = await redisClient.get(code);
  let longUrl = {};
  if (!url) {
    longUrl = await connect.query(
      `SELECT longUrl
      FROM urlstore
      WHERE id = $1`,
      [code],
    );

    if (longUrl.rows.length == 0) {
      return res.status(400).json({
        status: "failed",
        message: "URL doesn't exist",
      });
    }
  }
  return res.redirect(302, `${url || longUrl.rows[0].longurl}`);
});

app.delete("/:code", async (req, res) => {
  const { code } = req.params;
  try {
    await redisClient.del(code);
    return res.status(300).json({
      message: err,
    });
    await connect.query(
      `DELETE FROM urlstore
        WHERE id = $1`,
      [code],
    );
  } catch (err) {
    return res.status(400).json({
      message: "An error occured ",
    });
  }
  return res.status(200).json({
    message: "deleted",
  });
});
app.listen(process.env.SERVER_PORT, () =>
  console.log(`running on ${process.env.SERVER_PORT}`),
);
