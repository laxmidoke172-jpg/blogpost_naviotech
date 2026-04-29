# 📰 The Daily Blog — Full-Stack Blog App

A clean, full-stack blog built with **HTML/CSS/JS** (frontend) + **Node.js/Express** (backend) + **MySQL** (database).

---

## 📁 Project Structure

```
blog-app/
├── schema.sql              ← Run this in MySQL first
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── backend/
    ├── package.json
    ├── db.js               ← MySQL connection pool
    └── server.js           ← Express REST API
```

---

## ✅ Prerequisites

| Tool    | Version  | Download |
|---------|----------|----------|
| Node.js | 18+      | https://nodejs.org |
| MySQL   | 8+       | https://dev.mysql.com/downloads/ |

---

## 🚀 Step-by-Step Setup

### Step 1 — Create the MySQL Database

Open your MySQL client (MySQL Workbench, DBeaver, or the terminal):

```bash
mysql -u root -p
```

Then paste and run the contents of **`schema.sql`**, or run it directly:

```bash
mysql -u root -p < schema.sql
```

This creates the `blog_app` database and the `posts` table.

---

### Step 2 — Configure Database Credentials

Open `backend/db.js` and update the credentials to match your MySQL setup:

```js
const pool = mysql.createPool({
  host:     'localhost',
  user:     'root',       // ← your MySQL username
  password: '',           // ← your MySQL password
  database: 'blog_app',
});
```

Alternatively, you can use environment variables:

```bash
export DB_HOST=localhost
export DB_USER=root
export DB_PASSWORD=yourpassword
export DB_NAME=blog_app
```

---

### Step 3 — Install Backend Dependencies

```bash
cd blog-app/backend
npm install
```

This installs `express`, `mysql2`, `cors`, and `nodemon`.

---

### Step 4 — Start the Backend Server

```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

You should see:
```
✅ Blog API running at http://localhost:3000
```

---

### Step 5 — Open the Frontend

Open `frontend/index.html` in your browser. You can:
- Double-click the file in your file explorer, **or**
- Use a local server like VS Code's **Live Server** extension (recommended)

> ⚠️ The frontend calls `http://localhost:3000` — make sure the backend is running first!

---

## 🔌 REST API Reference

| Method   | Endpoint       | Description          |
|----------|----------------|----------------------|
| `GET`    | `/posts`       | Fetch all posts      |
| `POST`   | `/posts`       | Create a new post    |
| `PUT`    | `/posts/:id`   | Update a post by ID  |
| `DELETE` | `/posts/:id`   | Delete a post by ID  |

### Request Body (POST / PUT)

```json
{
  "title":   "My Post Title",
  "content": "The body of my post."
}
```

### Example — Create a post with curl

```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Hello World","content":"My first post!"}'
```

---

## 🗄️ Database Schema

```sql
CREATE DATABASE IF NOT EXISTS blog_app;
USE blog_app;

CREATE TABLE IF NOT EXISTS posts (
  id         INT           NOT NULL AUTO_INCREMENT,
  title      VARCHAR(255)  NOT NULL,
  content    TEXT          NOT NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---|---|
| `ECONNREFUSED` in browser console | Backend is not running — run `npm start` in `/backend` |
| `ER_ACCESS_DENIED_ERROR` | Wrong MySQL username/password in `db.js` |
| `ER_BAD_DB_ERROR` | Database not created — run `schema.sql` first |
| CORS error in browser | Normal if opening HTML via `file://`; use Live Server instead |
| Port 3000 in use | Change `PORT` in `server.js` and `API_BASE` in `script.js` |

---

## ✨ Features

- ✅ Create posts with title & content
- ✅ All posts loaded from MySQL (newest first)
- ✅ Edit posts via a smooth modal dialog
- ✅ Delete posts with a confirmation prompt
- ✅ Toast notifications for every action
- ✅ Loading skeleton animation while fetching
- ✅ Input validation on both frontend and backend
- ✅ XSS protection (HTML escaping)
- ✅ Responsive design (mobile-friendly)
