# ApplyFields

**Every opportunity. One place.**

ApplyFields helps people in India find government jobs, exams, scholarships and admissions, check if they can apply, and never miss a last date.

You don't need to be technical to read this page. The part for developers is at the end.

---

## The problem we solve

Government notices are spread over hundreds of websites. Many are long PDFs in difficult language. Other websites copy them with mistakes, ads and wrong links.

ApplyFields reads the official notices, puts the important facts in simple words, and sends you to the **official website** to apply.

---

## What you can do on ApplyFields

| You want to…                               | ApplyFields helps you…                                     |
| ------------------------------------------ | ---------------------------------------------------------- |
| Find a job, exam, scholarship or admission | Search everything in one place                             |
| Know if you can apply                      | Check your age, education and category against the rules   |
| Not miss a last date                       | Save it and get reminders                                  |
| Apply                                      | Open the official website and see which documents you need |
| Choose a career                            | See step-by-step career paths, courses and colleges        |
| Make a resume                              | Build one online                                           |
| Get help with a government service         | Book a slot at a nearby centre                             |

---

## Our websites

| Website              | Who it is for                                  | Open it                                                                  |
| -------------------- | ---------------------------------------------- | ------------------------------------------------------------------------ |
| **Main website**     | Everyone                                       | [applyfields-web-two.vercel.app](https://applyfields-web-two.vercel.app) |
| **Career website**   | Students choosing a course, college or career  | [applyfields-career.vercel.app](https://applyfields-career.vercel.app)   |
| **Services website** | People who need help with a government service | [applyfields-4alm.vercel.app](https://applyfields-4alm.vercel.app)       |
| **Partner website**  | Service centres and colleges that work with us | [applyfields.vercel.app](https://applyfields.vercel.app)                 |
| **Staff website**    | ApplyFields team only                          | [applyfields-admin.vercel.app](https://applyfields-admin.vercel.app)     |

The main website will move to **applyfields.com**. Android and iPhone apps are being built.

---

## How a job reaches the website

```mermaid
flowchart LR
    A["1. A government website<br/>posts a notice"] --> B["2. Our program finds it<br/>and reads the PDF"]
    B --> C["3. It is saved as a draft<br/>(the public can't see it)"]
    C --> D["4. A person on our team<br/>checks it with the PDF"]
    D --> E["5. It goes live<br/>on the website"]
```

- Our program looks for new notices every 3 hours.
- **Nothing goes live by itself.** A person checks it first.
- If a notice is over, or is not a real opening, we reject it.

---

## Our promises

1. **We never guess.** If the notice doesn't give a fee or a date, we say so.
2. **You always apply on the official website.** We don't take your application.
3. **We keep your information private.** Passwords and private keys are never stored in this project's files.

---

## Words you may see here

| Word                      | What it means                                                                 |
| ------------------------- | ----------------------------------------------------------------------------- |
| **Notice / notification** | The official paper that announces a job or exam                               |
| **Draft**                 | A job we found but have not checked yet                                       |
| **Publish**               | Make a job visible to everyone                                                |
| **Reject**                | Remove a draft that is over or is not a job                                   |
| **Scraper**               | The program that visits government websites and collects notices              |
| **Database**              | The place where all jobs and accounts are stored                              |
| **API**                   | The middle part that passes information between the database and the websites |
| **Repository (repo)**     | This folder, with all the files that make ApplyFields work                    |

---

## The team

| Person            | Role                        | Looks after                                       |
| ----------------- | --------------------------- | ------------------------------------------------- |
| **Samyutha**      | CEO, product and operations | What we build, partners, final approval           |
| **Likhith**       | Team lead                   | Overall design, database, staff website, releases |
| **YGS Karthik**   | Full stack engineer         | Main website, look and feel, accounts             |
| **Harshavardhan** | Backend and data engineer   | Scrapers, reading PDFs, search                    |

**Found a mistake in a listing?** Tell the team, with the link to the page and to the official notice.

---

# For developers

Full setup help is in [HOW_TO_RUN.md](HOW_TO_RUN.md). This is the short version.

### Start the project

You need Git, Node.js 22 and pnpm 10. The scraper also needs Python 3.11+ and uv.

```bash
git clone https://github.com/ApplyFields-in/applyfields.git
cd applyfields
pnpm install
cp apps/api/.env.example apps/api/.env    # ask Likhith for the values
pnpm dev                                  # starts the websites and the API
```

To run only one part: `pnpm dev:web`, `dev:admin`, `dev:partner`, `dev:service`, `dev:resume`, `dev:career` or `dev:api`. The websites need the API running too.

The scraper runs separately:

```bash
cd apps/ingestion
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### What is in each folder

| Folder                           | What it is                                       | Built with          | Local address           |
| -------------------------------- | ------------------------------------------------ | ------------------- | ----------------------- |
| [apps/web](apps/web)             | Main website                                     | Next.js             | `localhost:3000`        |
| [apps/admin](apps/admin)         | Staff website                                    | Next.js             | `localhost:3001`        |
| [apps/partner](apps/partner)     | Partner website                                  | Next.js             | `localhost:3002`        |
| [apps/service](apps/service)     | Services website                                 | Next.js             | `localhost:3003`        |
| [apps/resume](apps/resume)       | Resume maker                                     | Next.js             | `localhost:3004`        |
| [apps/career](apps/career)       | Career website                                   | Next.js             | `localhost:3005`        |
| [apps/api](apps/api)             | API, the one backend for every app               | NestJS, Prisma      | `localhost:4000/api/v1` |
| [apps/ingestion](apps/ingestion) | Scrapers and PDF reading                         | Python, FastAPI     | `localhost:8000`        |
| `apps/*mobile`                   | Mobile apps                                      | Expo, React Native  | Expo Go                 |
| [packages](packages)             | Shared design, types and settings                | TypeScript          |                         |
| [database](database)             | Tables, and every database change as an SQL file | Postgres (Supabase) |                         |
| [docs](docs)                     | Team rules, job format and decisions             |                     |                         |

Websites and mobile apps talk only to the API, never to the scraper. The scraper can only save drafts.

### Before you send your work

```bash
pnpm lint
pnpm typecheck
pnpm test
```

For the scraper, run these inside `apps/ingestion`: `uv run ruff check .` and `uv run pytest`.

### Rules

1. Work on your own branch and open a pull request. Likhith merges to `main`.
2. Never commit `.env` files, keys or passwords.
3. Never make up data. A missing value stays empty, with a reason.
4. Never use `prisma migrate`. Write the change as an SQL file in [database/changes](database/changes). [How database changes work](docs/decisions/002-database-changes.md).
5. Use only the colours from [packages/ui](packages/ui).

### Read more

- [How to run everything, and fix common problems](HOW_TO_RUN.md)
- [Team rules](docs/conventions.md)
- [Job format](docs/job-format.md): the fields every job must have
- [Live addresses](DEPLOYMENT_URLS.md)
