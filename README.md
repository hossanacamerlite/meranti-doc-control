# Meranti Document Control

A full-stack document control and submission register web application built with **React (Vite + Tailwind CSS)**, **Node.js / Express (OOP architecture)**, and **MySQL + Prisma 7**.

## Key Features
- **Submission Register Dashboard**: Filterable register tracking projects, documents, recipients, channels, owners, and submission statuses.
- **Draft-Blocking Approval Gate**: Enforces business logic on the backend (`SubmissionService`) so unapproved draft revisions (`isApprovedForIssue = false`) cannot be marked as `Sent`.
- **PDF Drawing Uploads & Preview**: Upload new revision PDFs via `multer` and view both uploaded and sample drawings directly in the browser.
- **OOP Backend Architecture**: Organized into `Database`, `Services`, `Controllers`, and `App` layers inside `server/src/`.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Node.js, Express, Multer, Prisma 7 (`@prisma/adapter-mariadb`)
- **Database**: MySQL (XAMPP / MariaDB)

## Local Setup

### 1. Prerequisites
- Node.js (v18+)
- XAMPP (with **MySQL** running on port `3306`)

### 2. Database & Backend (`server/`)
```powershell
cd server
npm install
```

Create a `server/.env` file with your local MySQL connection string:
```env
DATABASE_URL="mysql://root:@localhost:3306/meranti_doc_control"
PORT=5000
```

Run the Prisma migrations, generate the client, seed the sample data, and start the API:
```powershell
npx prisma migrate dev
npx prisma generate
node prisma/seed.js
npm run dev
```
The API will run at `http://localhost:5000`.

### 3. Frontend (`client/`)
Open a second terminal:
```powershell
cd client
npm install
npm run dev
```
Open the local Vite URL (usually `http://localhost:5173`) in your browser.
