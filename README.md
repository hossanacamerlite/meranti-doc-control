# Meranti Document Control

A full-stack document control and submission management system built for tracking engineering drawings, revisions, and client submissions.

## Tech Stack

- **Frontend:** React.js, Tailwind CSS
- **Backend:** Node.js, Express
- **Database & ORM:** MySQL, Prisma

## Project Structure

```text
meranti-doc-control/
├── client/                  # React.js + Tailwind CSS frontend
├── server/                  # Node.js + Prisma backend
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   ├── migrations/      # Prisma migration history
│   │   └── seed.js          # Sample projects & documents seeder
│   ├── uploads/             # Local file storage (gitignored)
│   └── .env.example         # Environment variable template
└── README.md
