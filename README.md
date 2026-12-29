# Attendify

## Local setup

1. Rotate any MongoDB Atlas password shared outside the Atlas console.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to the new Atlas connection string. Never commit `.env`.
3. In Atlas, allow this development machine's IP in Network Access and grant the database user access to the target database.
4. Run `npm install`, then `npm run dev`. Vite serves the UI and proxies `/api` requests to the local API.

The API stores students, teachers, and attendance in the `students`, `teachers`, and `attendances` collections. Student records support add, edit, delete, and search from the Students page.

`npm run build` creates the production UI. `npm start` serves that build and the API on localhost. This starter has no user authentication or authorization yet; keep it local and add role-based access controls before exposing it to a network.
