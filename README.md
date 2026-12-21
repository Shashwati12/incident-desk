# Incident Desk

[![CI](https://github.com/Shashwati12/incident-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/Shashwati12/incident-desk/actions/workflows/ci.yml)

Incident Desk helps small engineering teams track outages from the first report to the fix.

**The problem:** small teams often handle incidents in a chat channel. Messages scroll away, nobody is sure who is working on what, and afterwards no one can say how long the problem lasted or how it was fixed.

**The solution:** every incident gets one page with an owner, a severity, a status and a timeline of everything that happened. A dashboard shows what is broken now and how long fixes usually take.

**Live demo:** <https://incident-desk-pwgh.onrender.com>. Use the **Log in as admin** or **Log in as member** buttons. It runs on a free plan, so the first visit after a quiet period can take about a minute. The sample data is reloaded every time the server restarts.

![Dashboard with open incidents, severity and average time to resolve](docs/screenshots/dashboard.png)

## Features

- **Accounts and roles:** register, log in and log out. Members handle incidents. Admins also manage services and roles, and can delete incidents.
- **Incidents:** report, edit, assign, search, filter and page through incidents. Filters are kept in the address, so a filtered list can be shared.
- **Status workflow:** `open`, then `investigating`, then `resolved`. Steps cannot be skipped, resolving requires an explanation, and a resolved incident can be reopened.
- **Timeline:** every update, edit and status change is recorded with its author and time.
- **CSV export:** download every incident that matches the current filters, for a spreadsheet or a report.
- **Dashboard:** open work by severity and service, incidents without an assignee, and average time to resolve.
- **Works everywhere:** usable on phones, and follows the light or dark setting of your device.

## User workflows

1. **Report an incident:** click **Report incident**, then enter a title, a description, the affected service and a severity. An assignee is optional. The incident starts as **open**.
2. **Work on it:** on the incident page, click **Start investigating**. Post updates as you learn more, and edit the severity or assignee if they change.
3. **Resolve it:** write how it was fixed and click **Mark as resolved**. The page shows how long the incident lasted. If the problem comes back, click **Reopen**.
4. **See what needs attention:** the dashboard shows unresolved incidents by severity and service, and those waiting for an assignee. Each number links to the matching list.
5. **Find and share incidents:** search and filter the list, then copy the address or click **Export CSV**.
6. **Set up the team (admins):** add the services your team runs, and make other users admins.

| Action | Member | Admin |
|---|:-:|:-:|
| View, report, edit, assign and export incidents | ✓ | ✓ |
| Post updates and change status | ✓ | ✓ |
| Delete incidents | | ✓ |
| Add, edit and delete services | | ✓ |
| View email addresses and change roles | | ✓ |

## Screenshots

| Incident page | Incident list |
|---|---|
| ![Incident with status, details and timeline](docs/screenshots/incident-detail.png) | ![Incident list with search and filters](docs/screenshots/incidents.png) |

| Managing services | On a phone |
|---|---|
| ![Services page for admins](docs/screenshots/services.png) | <img src="docs/screenshots/mobile.png" alt="Incident page on a phone" width="260"> |

## Technologies

| Part | Used |
|---|---|
| Frontend | React 19, React Router, Vite, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Validation | Zod |
| Security | bcrypt, JSON Web Tokens, Helmet, express-rate-limit |
| Quality | Vitest, Supertest, ESLint, GitHub Actions |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer, and either [Docker](https://www.docker.com) or your own MongoDB.

**1. Get the code and install the packages**

```bash
git clone https://github.com/Shashwati12/incident-desk.git
cd incident-desk
npm install
```

**2. Start MongoDB**

```bash
docker compose up -d
```

To use another MongoDB, skip this and change `MONGO_URI` in the next step.

**3. Create the settings file**

```bash
cp server/.env.example server/.env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `server/.env` and replace the value of `JWT_SECRET` with the text printed by the second command. The server does not start with the example value.

**4. Load the sample data and start the app**

```bash
npm run seed
npm run dev
```

Open <http://localhost:5173> and log in:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@incidentdesk.dev` | `DemoAdmin123` |
| Member | `member@incidentdesk.dev` | `DemoMember123` |

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API on port 5000 and the website on port 5173 |
| `npm test` | Runs the API tests (MongoDB must be running) |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the website for production |
| `npm start` | Starts the API, which also serves the built website |
| `npm run seed` | Loads the sample data into an empty database |
| `npm run seed:reset` | **Deletes all data** and loads the sample data again |

### Settings

These go in `server/.env`.

| Name | Meaning |
|---|---|
| `MONGO_URI` | Address of the database |
| `JWT_SECRET` | Signs login tokens. At least 32 characters |
| `PORT` | Port of the API. Default: `5000` |
| `NODE_ENV` | `development` or `production` |
| `TRUSTED_PROXIES` | How many proxies stand in front of the server, so that rate limits count real visitors. Default: `0` |
| `DEMO_MODE` | `true` offers demo accounts on the login page and **resets all data every time the server starts**. Default: `false` |

## Architecture

```mermaid
flowchart LR
  Browser["React app"] -->|"JSON over HTTP, login cookie"| Routes
  subgraph API["Express API"]
    Routes["Routes: login, role and input checks"] --> Controllers["Controllers: request and response"]
    Controllers --> Services["Services: incident rules and statistics"]
    Services --> Models["Mongoose models"]
  end
  Models --> DB[("MongoDB")]
```

```text
client/src
  api/          all requests to the API
  components/   shared interface parts
  context/      who is logged in
  hooks/        loading data and submitting forms
  pages/        one file per page
server/src
  config/       settings, database connection, constants
  routes/       addresses, and who may use them
  validators/   rules for incoming data
  controllers/  turn a request into a response
  services/     business rules
  models/       database structure
  utils/        CSV writer and error type
  middleware/   login check, validation, rate limit, errors
  scripts/      sample data
server/tests/   API tests
```

### Data

- **User:** name, email, password hash, role
- **Service:** name, description
- **Incident:** title, description, severity, status, service, reporter, assignee, resolved time, and its **timeline**

### Design decisions

- **The timeline is stored inside the incident.** It is always shown together with the incident, so one read gets everything, and a status change and its timeline entry are saved in a single step.
- **The login token is in an `httpOnly`, `SameSite=Strict` cookie.** Scripts on the page cannot read it, and other websites cannot use it to send requests.
- **The role is read from the database on every request.** A changed role applies at once, instead of when the token expires.
- **Two people cannot change a status at the same time.** The update only applies if the status is still the one that was read. The second person gets a clear message.
- **Validation happens in one place.** Controllers only receive data that passed a Zod schema, which also keeps query operators such as `$ne` out of database queries.

## API

All addresses start with `/api`. Everything except `health`, `config`, `register`, `login` and `logout` requires a login.

| Method | Address | Purpose | Access |
|---|---|---|---|
| POST | `/auth/register` | Create an account | Anyone |
| POST | `/auth/login` | Log in | Anyone |
| POST | `/auth/logout` | Log out | Anyone |
| GET | `/auth/me` | Current user | Logged in |
| GET | `/incidents` | List. Accepts `status`, `severity`, `service`, `assignee`, `search`, `page`, `limit` | Logged in |
| POST | `/incidents` | Report an incident | Logged in |
| GET | `/incidents/export` | Download as CSV. Accepts the same filters, except `page` and `limit` | Logged in |
| GET | `/incidents/:id` | One incident with its timeline | Logged in |
| PATCH | `/incidents/:id` | Edit details or assignee | Logged in |
| POST | `/incidents/:id/status` | Change status | Logged in |
| POST | `/incidents/:id/updates` | Add a timeline update | Logged in |
| DELETE | `/incidents/:id` | Delete an incident | Admin |
| GET | `/services` | List services | Logged in |
| POST | `/services` | Add a service | Admin |
| PUT, DELETE | `/services/:id` | Change or delete a service | Admin |
| GET | `/users` | List users | Logged in |
| PATCH | `/users/:id/role` | Change a role | Admin |
| GET | `/stats` | Dashboard numbers | Logged in |
| GET | `/health`, `/config` | Server status and demo setting | Anyone |

Errors always have the same shape, so the website can show each message next to the right field:

```json
{
  "error": {
    "message": "Some of the information is not valid",
    "fields": { "title": "Title must be at least 5 characters" }
  }
}
```

## Testing

`npm test` runs the API tests against a real MongoDB, in a separate `incident-desk-test` database. They cover registration and login, roles, validation, searching and filtering, the status workflow, two people changing a status at the same time, the CSV export, and the dashboard numbers. GitHub Actions runs the linter, the tests and the production build on every push.

The main workflows were also checked in Chrome, on desktop and phone sizes, in development mode and with the production build.

## Bugs found and fixed

| Bug | How it was found | Fix |
|---|---|---|
| A mistyped filter, such as `status[$ne]=open`, was silently ignored, so the list showed every incident | An API test expected an error and got a full list | Filters are checked strictly, so an unknown one returns an error |
| A dashboard count did not match its list: "Critical: 1" opened a list of 2 | Comparing the dashboard with the list in the browser | The list counted resolved incidents too. The dashboard now links to unresolved incidents only, through a new `unresolved` filter |
| On phones, the status steps ran into each other ("InvestigatingResolved") | Screenshots at phone size | Spacing and a smaller font on small screens |
| Export CSV would fail with an error on `/incidents?limit=3` | Reviewing Code0's plan before approving it | The button drops `limit` as well as `page` |
| A new export test failed on the format of the file name | The first test run | The test was wrong, not the app, so the test was corrected |
| Security problems in logins, registrations, exports and rate limiting on Render | Code0's security review, confirmed by measuring | See the table below |

## AI development experience

I used two AI tools. **Claude Code** wrote most of the first version from the decisions I made about the idea, roles, language and hosting. I then used **Code0** to understand the code, build and test a new feature, and review security. In Code0, I used Claude as the AI provider.

### 1. Understanding the login flow

- **What Code0 did:** explained how a login travels from the form to the protected API routes, naming each file in order.
- **What I verified:** in the browser's developer tools, the login cookie is marked `HttpOnly` and `SameSite=Strict`, and `document.cookie` does not show the token. After deleting the cookie, the app sends you back to the login page.
- **Outcome:** a clear map of the login code, and proof that scripts on the page cannot read the token.

![Code0 explaining the login flow file by file](docs/screenshots/code0-login-flow.png)

### 2. Building the CSV export

- **What Code0 did:** asked which columns to include, wrote a plan, waited for approval, and then added the API endpoint and the **Export CSV** button.
- **What I decided:** I chose the list columns plus the description. I approved the plan with one change: the button also had to drop `limit`, because `/incidents?limit=3` would have made the export fail. That gap was found while checking the plan with Claude Code.
- **What I verified:** I downloaded three files. Filtering by unresolved gave exactly the unresolved incidents. An incident titled `=1+1 test formula` was exported as text, not as a formula. Exporting from `/incidents?limit=3` gave every incident, not just three.
- **Outcome:** a working export that follows the structure of the existing code.

![The plan Code0 wrote for the CSV export](docs/screenshots/code0-export-plan.png)

### 3. Testing the export

- **What Code0 did:** its Test Writer agent wrote 9 tests for login, filters, paging, formula protection, and commas and quotes. One failed at first because it expected a slightly different file name header, and Code0 corrected the test.
- **How it was verified:** the full test suite, the linter and the build were run again outside Code0, and GitHub Actions runs them on every push.
- **Outcome:** 42 passing tests.

### 4. Reviewing security

- **What Code0 did:** reviewed the whole project and reported 8 findings, none of them critical or high. Each came with steps to reproduce it.
- **How it was verified:** four findings were reproduced against a running server, fixed with Claude Code, and measured again. The last one could only be checked on the live site.

| Finding | Before | After |
|---|---|---|
| Login answered faster for unknown emails, which revealed who has an account | About 6 ms, compared with 86 ms | About 86 ms for both |
| No limit on creating accounts | 25 of 25 accepted | Stops after 20 per hour |
| No limit on exports | 25 of 25 accepted | Stops after 10 per minute |
| On Render, the login limit counted Render's servers instead of visitors | 5 failed logins were spread over separate counters, so visitors shared them | One steady count, even with a faked IP address |

- **Outcome:** the four fixes above. The remaining findings are accepted for a demo, and the important ones are listed under known limitations.

## Known limitations

- Anyone can create an account and gets full member access. Real use would need invitations or approval by an admin.
- Demo mode offers a public admin login. It is only meant for the online demo.
- The CSV export is built in memory, which would be too slow for a very large number of incidents. Its dates are in UTC.
- If an export fails, for example because the login expired, the browser shows the error as plain JSON.
- There is no email verification or password reset.
- Logging out removes the cookie from the browser, but a copied token would stay valid until it expires after 7 days.
- Pages do not update live. Reload to see changes made by other people.
- Search only looks at incident titles.
- The website has no automated tests of its own. The tests cover the API.
