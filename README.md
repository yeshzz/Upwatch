UpWatch

Know your website is down before your users tell you.**

UpWatch is a MERN application that automatically checks your websites every minute. It shows which are up or down, how fast they respond, and records every outage.

The problem

Small teams often find out that a website is broken only when a user complains. By then, people have already been affected.

The solution

Add a website once and UpWatch keeps watching it. When something fails, it shows the reason and suggests what to check next.
Features

- Add and delete websites (`https://` is added if missing)
- Automatic check every 60 seconds, plus a **Check now** button
- Up/down status, HTTP code and response time in milliseconds
- Downtime incidents with start time, reason and duration
- Last 20 checks per site (checks older than 7 days are deleted automatically)
- Dashboard with summary cards, search and status filter
- Health bar, uptime percentage and response-time graph (last 30 checks)
- SSL certificate expiry warning (14 days or less)
- Suggested fixes for common failures
- Input validation, consistent API errors, and blocking of private/local addresses

"Up" means the server replied within 10 seconds with a status code below 400.

Technologies

MongoDB, Mongoose, Express 5, React 19, Vite, Node.js 22+, node:test, Supertest

Architecture

```
React (client) --/api--> Express routes --> controllers --> Mongoose models --> MongoDB
                                                ^
                 scheduler (monitor.js) --> checker.js --> monitored websites
```

```
client/src/    App.jsx, api.js, components/
server/src/    routes/ controllers/ models/ services/ middleware/ utils/
server/tests/  URL validation, checker and API tests
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server health |
| GET | /api/sites | List sites |
| POST | /api/sites | Add a site: `{ "name", "url" }` |
| DELETE | /api/sites/:id | Delete a site and its history |
| POST | /api/sites/:id/check | Check immediately |
| GET | /api/sites/:id/history | Recent checks and incidents |

Setup

You need Node.js 22.12 or newer and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
npm run install:all
cp server/.env.example server/.env   # Windows: copy server\.env.example server\.env
```

Put your MongoDB connection string in `server/.env`, then:

```bash
npm run dev
```

Open http://localhost:5173

 Tests

```bash
npm test
```

API tests use a temporary in-memory MongoDB. The first run downloads it.

Screenshots
<img width="1671" height="962" alt="image" src="https://github.com/user-attachments/assets/d8199329-991e-42f5-af9f-fd62aaa61e10" />


Known limitations

- No login: anyone who can reach the app can add or delete sites. Do not expose it publicly.
- Private addresses are checked before each request, but DNS could change between the
  check and the request (DNS rebinding).
- Redirects are not followed; a 3xx reply counts as up.
- Designed for one server instance and at most 50 sites.
- No email or chat alerts.
- The React frontend has no automated tests.
- The site list runs one extra database query per site.
- Two simultaneous requests could exceed the 50-site limit.

AI development experience (Code0)

| Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|
| Understanding the check flow | Explained the path from monitor.js to checker.js and MongoDB | Compared it with performCheck in monitor.js | I can explain how a check is run and saved |
| Fixing the ".com" bug | Updated the hostname check in url.js so empty parts are rejected | Ran npm test and tried ".com" in the app | ".com" is now rejected |
| Code review | Found two limitations in siteController.js | Checked listSites and createSite in the code | Noted as future improvements |
|I used Code0 in VS Code, with Copilot as the AI provider, to understand the code flow, work on a validation bug and review the backend. I checked its answers against the code and tested the app myself.

AI tools used: Code0 (tasks listed above) and Claude (initial code, dashboard upgrade and setup guidance).
