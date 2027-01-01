# Assistants: planning with Claude or ChatGPT

A parent or a teacher connects their assistant to Scoluna and plans by talking: "What does Mia find
tricky?", "One level a day about the clock for all of 2b, Monday to Friday" (issue #944). One MCP
server serves both Claude and ChatGPT. It runs in the app's Worker at `https://scoluna.com/mcp`.

```
Assistant ── POST /mcp ──► 401, where to sign in
   │  OAuth 2.1 with PKCE (/.well-known/oauth-*, /api/auth/oauth2/*)
   └► /account/connect ── the grown-up signs in and allows it ──► token ──► /mcp: the tools
```

## Rules

- **Only what the grown-up may do.** Every tool goes through the groups of the grown-up who
  connected. An id from anybody else is "no such group or child".
- **First names only.** `first-names.ts` cuts every name to the first word, with an initial when two
  in a group share it. Surnames, usernames, patterns, email addresses and login cards are in no
  answer. A tool that makes a child answers with the link to the login cards.
- **Nothing is deleted.** No tool removes a child or a group. Planned levels can be taken out again;
  what was played stays.
- **The grown-up decides twice.** On `/account/connect` they allow looking, and planning with it or
  not. The server's instructions tell the assistant to show a plan and ask before it saves.
- **Disconnecting works at once.** A token lasts an hour, so `/mcp` looks up the consent on every
  request. Without one the answer is the same 401 as without a token.
- **Only Claude and ChatGPT.** `ASSISTANTS` in `src/app/core/accounts/assistants.ts` lists them. An
  assistant names itself by the web address of a document on its own site (a client ID metadata
  document), and only those hosts are fetched. There is no open registration.
- The [privacy notice](../../src/app/pages/privacy/privacy-text.ts) and the connect page say what an
  assistant sees. Change them together with the tools.

## Tools

| Tool                    | Scope            | Does                                                                      |
| ----------------------- | ---------------- | ------------------------------------------------------------------------- |
| `list_groups`           | `scoluna:read`   | Families and classes with their children, ages, school years, last played |
| `get_progress`          | `scoluna:read`   | Rounds, minutes, the skill report, and levels for up to six children      |
| `find_levels`           | `scoluna:read`   | Levels by words, skill, school year, game or school-book page             |
| `get_plan`              | `scoluna:read`   | What is planned, for whom, and who has played it                          |
| `plan_levels`           | `scoluna:manage` | Adds levels from a day on, for some or all children                       |
| `remove_planned_levels` | `scoluna:manage` | Takes planned levels out, by level or by day                              |
| `create_group`          | `scoluna:manage` | A new family or class                                                     |
| `rename_group`          | `scoluna:manage` | A new name for one                                                        |
| `add_children`          | `scoluna:manage` | Children with a name, age and school year                                 |
| `update_child`          | `scoluna:manage` | Name, age or school year of a child                                       |

Each tool says whether it only reads and whether it replaces something; ChatGPT asks before those
that do not only read. A tool that cannot do what it was asked says why in words, and then nothing
is saved.

A plan is the same picks as "Practise this week" ([accounts.md](accounts.md)): at most six wait for
a child at once, up to 60 days ahead, and after a few days they disappear. `plan_levels` lets each
level wait for seven days, or for as many days as fit when there are more. Days start at midnight
in the family's time zone, which the assistant passes along.

## Code

| File (`src/worker/assistant/`)     | Holds                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `assistant.ts`                     | What `src/worker/index.ts` loads on demand: this part holds every level    |
| `oauth.ts`                         | A second Better Auth, on the same tables, with the sign-in for assistants  |
| `mcp.ts`                           | `/mcp`: the guard, the consent, the instructions and which tools there are |
| `read-tools.ts`, `manage-tools.ts` | The tools                                                                  |
| `desk.ts`                          | What they share: fields, errors in words, the group and its children       |
| `levels.ts`                        | The app's own catalog and search, in the four languages                    |
| `connections.ts`                   | What is connected: `/api/assistants`                                       |
| `days.ts`, `first-names.ts`        | Pure: days in a time zone, what a child is called                          |

`migrations/0003_assistants.sql` holds the tables Better Auth's OAuth provider needs.
`connect.spec.ts` fails when an update of Better Auth wants another column: write a new migration
then.

## Checking it

`vp test run src/worker/assistant` runs the whole way in with the documents Claude and ChatGPT
publish, and every tool. To try it for real, run the built Worker ([accounts.md](accounts.md)) and
point an MCP client at `http://localhost:<port>/mcp`. Claude and ChatGPT connect from their own
servers, so they only reach an address on the internet.

To be listed in the directories of Claude and ChatGPT, each needs a submission by the owner of the
site. Until then a grown-up adds the address by hand, as `/account/assistants` explains.
