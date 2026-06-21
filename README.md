# URL Encoder / URL Shortener API

A simple URL shortening service built with Node.js, Express, PostgreSQL (Supabase), and Snowflake-style distributed ID generation.

## Features

- Shorten long URLs
- Redirect shortened URLs to original URLs
- PostgreSQL persistence via Supabase
- Snowflake-style unique ID generation
- Base62 URL-safe encoding
- REST API

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Supabase
- Snowflake ID Generator
- Base62 Encoding

## Installation

### Clone the repository

```bash
git clone https://github.com/<your-username>/url-encoder.git
cd url-encoder
```

### Install dependencies

```bash
npm install
```

### Create environment variables

Create a `.env` file in the root directory:

```env
DB_HOST=your-host
DB_PORT=5432
DB_USER=your-user
DB_PASSWORD=your-password
DB_NAME=postgres
PORT=8000
```

### Start the server

```bash
npm start
```

or

```bash
node app.js
```

## API Endpoints

### Health Check

```http
GET /
```

Response:

```json
{
  "message": "server connected"
}
```

---

### Shorten URL

```http
POST /shorten
```

Request:

```json
{
  "longUrl": "https://www.unilag.edu.ng"
}
```

Response:

```json
{
  "shortUrl": "http://localhost:8000/oamnb7yyp6"
}
```

---

### Redirect

```http
GET /:code
```

Example:

```http
GET /oamnb7yyp6
```

Redirects to:

```txt
https://www.unilag.edu.ng
```

## Database Schema

```sql
CREATE TABLE urls (
    id BIGINT PRIMARY KEY,
    short_code TEXT UNIQUE NOT NULL,
    long_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## Project Structure

```txt
.
├── app.js
├── db.js
├── snowflake.js
├── base62encoder.js
├── package.json
├── .env
└── .gitignore
```

## Security Notes

- `.env` files are ignored by Git.
- Database credentials should never be committed.
- Parameterized SQL queries are used to prevent SQL injection.

## License

MIT
