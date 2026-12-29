# B — Career and learning handbook

Sanitized personal copy. 29 December 2026.

This file is the one to keep if you cannot keep the repository. It does not include passwords, tokens, host names, client secrets, or private request payloads. Technical names of modules are included because you need them to explain your work.

Confirm before you say any of this in an interview:

- The Git display names “Ankit Biswas” and “Biswas, Ankit” are both you. They share one email in this repository.
- Your internship dates. They are not stored in Git.
- Anything about a team, stand-ups, or tickets. This clone has none.

## 1. Project in one page

WFIMS is a workforce web application. Employees check in, request leave, and see shifts. Managers and HR approve requests and add people. Administrators manage roles, permissions, and settings. The browser is React. The server is ASP.NET Core on .NET 10. Local data is SQL Server. The cloud database is PostgreSQL. Sign-in is a username or an email plus a password stored as a BCrypt hash. Google and Microsoft sign-in match the email and do not use that password.

You can explain the June 2026 commit as the day the whole application was first stored in Git under your email. You can explain the December 2026 commits one by one, because each diff is small and tied to a visible failure.

## 2. What I can say I did

First person, safe to speak:

“I worked on a workforce attendance system. The first Git snapshot of the application is under my author email. In December I took that system onto a PostgreSQL host. The API crashed because UTC times were written into timestamps that had no time zone, so I changed the column type and updated the tables that already existed. Employees saw an empty menu because their role had no permission claims, so I seeded those grants. Leave showed zero because the balance row was missing, and the shift calendar showed zero because no assignment overlapped the month. I seeded both and made them continue into the next year. Admin screens returned forbidden because the token carried a long role name while the server expected Admin or HR. I added the short role to the token. Adding a person did not create an employee row and did not survive a database rule on the version column, so the directory never grew. I created the employee row, fixed the version value, and showed the new total. I then wrote one notification per active user so every role sees who joined. I did not have automated tests or stored performance timings, so I do not claim a percentage speedup.”

## 3. Resume

### Short project line

Built and hardened a role-based workforce system for attendance, leave, shifts, and notifications, using React and ASP.NET Core with SQL Server locally and PostgreSQL in the cloud.

### Longer project paragraph

The system lets four roles run day-to-day workforce work: punch in and out, request and approve leave, assign shifts, and manage accounts. I am the only author email in the Git history. After the initial snapshot I made the API run on PostgreSQL, connected Google and Microsoft sign-in by email, repaired empty menus, zero leave totals, and empty shift calendars, aligned role claims with server checks, and made a new hire appear in the directory and in everyone’s notification list.

### Bullets that stay true without fake percentages

- Diagnosed a cloud API startup crash caused by UTC values written to timestamps without a time zone, and mapped and altered the columns so seeding could finish.
- Seeded role permissions so employees received a navigation menu instead of an empty sidebar.
- Created missing leave-balance and shift-assignment data, then generated the next year’s balances and open-ended shifts so the screens do not reset at year end.
- Corrected JWT role claims so administrator and HR checks matched the role names the API expects.
- Made user creation also create the employee record, refresh directory totals, and notify every active account.
- Made notification messages navigate to a page the signed-in role is allowed to open.
- Added Google and Microsoft sign-in that binds an existing account by email, separate from the application password.
- Shipped the work as small commits on the main branch, each tied to one user-visible failure.

Do not write “reduced API time by X%”, “increased coverage from X to Y”, or “resolved 95% of tickets.” Those measurements are not in the repository.

### Spoken version of one bullet

“When someone was added, the user row could save without an employee row, and the employee screen still showed the old total. I created the missing employee record, stopped a stale list response from overwriting the new one, and drove the heading from the server’s total count. The same action now writes one in-app notification for each active person.”

## 4. Skills matrix

| Skill | Where you used it | Interview line |
|---|---|---|
| React | Pages, context, router guards | “The menu and the route guard both check the role.” |
| ASP.NET Core | Controllers, JWT, attributes | “Hiding a button is not authorization. The server attribute is.” |
| EF Core | One model, two databases | “EnsureCreated does not alter a column that already exists.” |
| SQL | Scripted SQL Server schema versus cloud bootstrap | “The big seed script never ran on the cloud database.” |
| OAuth | PKCE for Google and Microsoft | “The provider proves the email. Our password is a different secret.” |
| RBAC | Roles plus permission claims | “An empty permission set hid every menu item for employees.” |
| Debugging | Compare data, token, and UI | “I counted rows before I restyled the table.” |
| Git | 16 commits, one email | “I can walk through each December commit.” |

Study further: automated tests, a real refresh-token flow, and one source of leave numbers instead of both C# and the database.

## 5. Seven-day revision

| Day | Goal | Read | Check yourself |
|---|---|---|---|
| 1 | Explain the product and the four roles | A1 sections 1–3 | Say the 30-second and 2-minute versions aloud |
| 2 | Name the stack without guessing versions | A2 section 2 | Why PostgreSQL and SQL Server both exist |
| 3 | Draw the request path | A2 sections 4–5 | Where a 403 is different from a 401 |
| 4 | Walk add-user, check-in, and leave | A1 section 5, A3 | What happens if the balance row is missing |
| 5 | Find files from memory | A4 section 6, skim A5 headings | Which file issues the token |
| 6 | Tell nine defect stories, no fake percents | A4 section 3 | Which commit did not finish the crash |
| 7 | Answer the question bank | This file, section 7 | Record yourself on questions 1–25 |

## 6. Thirty-minute cheat sheet

- Product: attendance, leave, shifts, people, notifications, four roles.
- UI: React 19, Vite, React Router, Axios, context, no Redux.
- API: .NET 10, controllers, services, repositories, EF Core, JWT, BCrypt.
- Data: SQL Server scripts locally, PostgreSQL bootstrap in the cloud, 35 tables in the SQL script.
- Sign-in: username or email, plus the application password. Google uses the same email and ignores that password.
- Your clearest bugs: timestamps, empty menu, zero leave, zero calendar, 403 from role names, notification click, user not listed, count not updated, no broadcast.
- Your clearest feature work: cloud host files, SSO, rolling balances and shifts, new-user notifications.
- Never claim: test coverage, ticket rate, or a speed percentage.
- Sign-in again after role-claim changes. Old tokens stay old.

## 7. Interview bank

Answers are the professional version. The beginner version is the first sentence. A follow-up is in italics.

### Project and domain

1. **What was the project?** A workforce system for punches, leave, shifts, and accounts. *Which role sees reports?* Manager, HR, and admin. Employees are redirected.
2. **What problem does it solve?** It replaces scattered sheets for attendance and leave with one role-based app. *What is still manual?* Mail and Teams only send if those integrations are configured.
3. **Who are the users?** Employee, manager, HR, admin. *Is there a super-admin?* An older document mentions one. The current rule set does not.
4. **Why does leave show a number and a paragraph?** The paragraph is policy text. The number comes from a balance row plus monthly accrual. *Why would the number be zero?* The balance row for that year is missing.
5. **What is accrual?** Days earned as months pass. Casual is 0.75 per month, capped at 9. *Where is that written?* In `CompanyLeavePolicy`, and a policy can also exist in the database.
6. **What is a shift assignment?** A template linked to an employee between two dates. A null end date means it continues. *Why did the calendar show nothing?* No row overlapped the month.
7. **What happens on approved leave?** Punches for those dates are rejected. *Where?* `AttendanceService` before check-in and check-out.
8. **What is the difference between a user and an employee?** A user can sign in. An employee is the workforce record. Adding a user now creates the employee when one is missing. *What if that second insert fails?* The user still exists, and the error is logged.
9. **How does a new hire get a shift and leave?** Continuity creates a balance for this year and next, and an open assignment if none exists. *Does next year copy unused days?* No. Carry starts at 0 so January is not doubled.
10. **What are the employment types stored by the database check?** Intern, Full-Time, Contractor. Older documents list more names. The API accepts some older labels and maps them.

### Architecture and stack

11. **Draw the architecture.** Browser, API, one database, optional Google, Microsoft, mail, and Teams. *Which database in the cloud?* PostgreSQL. Local scripts target SQL Server.
12. **Why two databases?** The original scripts are SQL Server. The cloud blueprint database is PostgreSQL. One EF model is adapted at startup. *What broke?* UTC into timestamp without time zone.
13. **What is a layer?** Screen, controller, service, repository, table. *Do you always use MediatR?* No. Some controllers call services directly.
14. **What is a DTO?** The JSON shape, separate from the table class. *Why?* So a column change is not automatically a public contract.
15. **What is JWT?** A signed token sent as Bearer on later calls. *What is inside?* User, employee code, roles, permission claims.
16. **Access token versus refresh token?** Access calls the API. Refresh asks for a new access token. *Does the UI refresh automatically?* No. A 401 clears the session.
17. **What is BCrypt?** A one-way password hash. Login hashes the typed password and compares. *Can you read the password back?* No.
18. **What is PKCE?** A proof the same browser that started OAuth is finishing it. *Why not put the client secret in React?* Anyone can read the JavaScript.
19. **What is CORS?** The API allow-list of browser origins. *Is CORS the same as login?* No. CORS decides which site may call. Login decides who the caller is.
20. **How does the cloud process listen?** It binds all interfaces on the platform port and exposes a health URL. *Why not only localhost?* The platform cannot reach localhost inside the container.
21. **What does CI do?** It builds the API and lints and builds the frontend. *Does CI deploy?* Not in these workflow files.
22. **Why is the API URL baked into the frontend?** Vite reads it at build time. *What do you do if the API moves?* Build the frontend again.
23. **What is soft delete?** The row stays and is filtered out. *Why?* History and foreign keys.
24. **What is a public id?** A GUID in URLs instead of the numeric key. *Why?* It is harder to guess and stable if keys differ per database.
25. **What is EnsureCreated?** It creates missing tables. It does not alter a column that is already there. *So how did you change timestamps?* With an explicit alter on startup.

### Features and bugs

26. **Tell me about a hard bug.** The API died during seed because of timestamp types. I changed the mapping and altered existing columns. *How did you know it was not the connection URL?* The URL commit still crashed. The exception named the timestamp type.
27. **Empty sidebar?** Permission claims were missing for the employee role. The menu checks those claims. Admin skips the check, so admin still saw items. *Fix?* Seed the grants and sign in again.
28. **Leave total zero?** No balance row. Policy text does not calculate the total. *Fix?* Create the row, and keep creating the next year.
29. **Calendar zero?** No overlapping assignment. *Fix?* Seed templates, then keep assignments open-ended.
30. **403 for admin?** Token role string did not match the attribute. *Fix?* Add Admin and HR claims from the role code.
31. **Notification click?** The handler was not on the whole card, and some destinations were forbidden. *Fix?* Click the card, and choose a route that role may open.
32. **User not in the list?** The employee row was never inserted, and the version column could reject the insert. The UI also cached the old page. *How did you confirm?* The list count matched the old accounts.
33. **Count stayed the same?** The heading used the page length, and managers were blocked from the user screen and from create permissions. *Fix?* Use the server total, allow the screen, grant the permission.
34. **Who sees “new user added”?** Every active user, including the new one. One database row each. *What if notify fails?* The account still exists.
35. **Username or email?** Both, in the same box. Password is the one set on the form. Google uses only the email. *Can they type the Google password in the form?* It will fail unless it happens to equal the stored password.
36. **What did you personally verify versus infer?** I can point at commits and code. I cannot point at a load-test report. *Which commit was incomplete?* The connection-URL commit, until timestamps were fixed.
37. **What would you test by hand?** Add a user as manager, see the employee total increase, open the bell as an employee, click the message, land on the directory. *What do you not automate today?* There is no test project.
38. **How did you avoid counting a failed attempt as a fix?** The crash remained after the URL change. I only call the timestamp commit the fix.
39. **What is row version?** A concurrency token. On PostgreSQL the insert omitted it, and the column rejected the row. The app now writes a value. *On SQL Server?* The database generates it. The stamp runs only for PostgreSQL.
40. **What is a stale cache?** A slow response arriving after a newer save and replacing fresh data. *Fix?* Ignore the response if its request id is old.

### Security and data

41. **Where is authorization enforced?** On the API attributes and again in the route guard. *Which one matters if someone calls the API directly?* The API.
42. **What can an employee not open?** Reports, leave approval, attendance approval, shift assignment, system settings, user admin. *How?* The guard sends them to their dashboard.
43. **What can a manager do that an employee cannot?** Approvals, reports, add user, assign shifts. *Can a manager edit the permission matrix?* No. That is admin.
44. **How are permissions named?** `module:action`, for example `leave:approve`. *Who skips the check?* Admin and HR. Managers skip a short employee and user list.
45. **What is account lockout?** Failed passwords increment a counter and can set a lock time. *Does Google increase that counter?* No. Google does not check the password.
46. **Forgot password?** A memory token for 30 minutes and an email if mail works. *What if there are two servers?* The token is on one process only.
47. **What do you never commit?** Connection strings, provider secrets, local settings files with passwords. *Where do they live?* Host environment or a local file that stays out of Git.
48. **SQL injection?** Queries go through EF parameters, not string-built SQL in the request path. *Is that every script?* The hand-written SQL files are scripts you run yourself, not user input.
49. **What is unique about attendance?** One row per employee per date. *Events?* Many punches and breaks under that row.
50. **How are leave types aliased?** CL and PERSONAL map to casual. EL and ANNUAL map to earned. *Why?* Older codes in data.

### Frontend

51. **How is language done?** English string files plus lazily loaded locale bundles. *Can you switch before login?* Yes.
52. **How is the session stored?** `localStorage`. *Risk?* A script on the page can read it. That is why XSS matters.
53. **What is context?** React state for auth, language, and notifications. *Is notification context on the login page?* No. It is inside the signed-in layout.
54. **Why lazy pages?** So the first download is smaller. Each module loads when opened. *Did you measure the saving?* No.
55. **What does the employee subtitle count?** The server total, not the eight rows on the current table page. *Why both numbers?* The table footer is the filtered page. The subtitle is the directory.
56. **What event refreshes dashboards?** A browser event after create. *Is that a server push?* No. It is in the same browser tab. Other users see it when their bell refreshes.
57. **How often do notifications refresh?** About 30 seconds while the tab is visible, plus focus and opening the bell. *On error?* The old list stays.
58. **What is the login label?** Username. The same box accepts email. *Is the JSON property always called email?* The client sends the identifier as the username field. The server also accepts an email field.
59. **Charts?** Recharts on dashboards and report pages. *Is there a warehouse?* No. Reports start from API data and definitions.
60. **Form validation?** Required fields in the UI, FluentValidation on some API commands, and service checks for leave entitlement.

### Backend and API

61. **What is the response envelope?** Success, data, message, errors. *Why one shape?* The client unwraps one way.
62. **What is 404 on today’s attendance?** No punch yet. The UI treats it as empty. *Is that a bug?* No.
63. **What is 403?** Signed in, not allowed. *What is 401?* Not signed in, or the token was rejected.
64. **Page size?** Clients ask for a page. The API clamps user and employee pages to 500. *Why a cap?* So one call cannot ask for an unbounded list.
65. **Health endpoint?** Unauthenticated process check. *Does it prove the database?* The startup path touches the database. The health action itself is a liveness check. Do not overclaim.
66. **Where are business rules for leave days?** `CompanyLeavePolicy` and the entitlement service. *And the published policy?* Stored and editable by admin and HR.
67. **Transactions?** MediatR can run inside a transaction behavior. A direct service uses its own save. *Announcements?* They save after the user save. A notify failure does not remove the user.
68. **Audit?** Recent audit rows have an endpoint. *Is every click audited?* Only where the code writes an audit row. Do not claim full audit coverage.
69. **Lookups?** Departments, locations, leave types. The path is lookup, singular. *What if you pluralize it?* 404.
70. **Import employees?** There is a create-permission import endpoint. It does not run the new-user announcement. *Say that if asked.*

### Git and delivery

71. **How many authors?** One email, two display names. *Percent of commits?* 100% of this repository’s commits. That is not a business-ownership percentage.
72. **How do you describe the first commit?** A full snapshot. I do not pretend each line has its own ticket. *Later commits?* One purpose each.
73. **Branch model in this clone?** `main` only. *Pull requests?* Not stored here.
74. **What does a good commit message look like in this history?** The user-visible result, such as “Open a notification when its message is clicked.” *Not?* A file list.
75. **How do you deploy?** The blueprint builds the API image and the static site from the branch. CI is a separate build. *Free-tier limit?* The process can sleep after idle time. That is the platform, not a bug in a controller.

### Behavioral, still tied to evidence

76. **How did you decide what to fix first?** The running site was down, so startup came before labels and notifications. *Evidence?* The crash commit is earlier than the label commit.
77. **Tell me about a wrong first fix.** Accepting the database URL was necessary but not sufficient. The next exception was the timestamp type. *What did you learn?* Read the next exception before calling it done.
78. **How did you check a UI bug?** I compared the API count with the screen before editing the table. *Result?* The row was absent, so the bug was the insert.
79. **How did you protect other roles?** Employee routes stayed blocked when I opened the user list to managers. Roles and the permission matrix stayed admin-only. *Why mention that?* A fix can widen access by accident.
80. **What would you improve next?** Automated tests around login claims, leave accrual, and create-user. One place for leave numbers. Refresh tokens in the client. *Why not claim you already did that?* The code does not have it.
81. **Describe a tradeoff.** Notifications are many rows, not one broadcast row. More writes, simpler reads per person, and the existing inbox works. *Failure mode?* Notify is allowed to fail without deleting the user.
82. **How do you explain a year from now?** Read volume A4 case studies. Each one has the cause, the commit, and what not to exaggerate.
83. **What did you learn about tokens?** They are a snapshot. Seeding a permission does nothing for a token already in the browser. *User action?* Sign out and sign in.
84. **What did you learn about caches?** A cache must know when its key is stale, and an in-flight call must not write after a newer call. *Where?* The employee list.
85. **What did you learn about dates?** A date range that ends on 31 December silently empties the product on 1 January. Open-ended assignments avoid that. *Leave?* A new balance row per year.
86. **How do you handle secrets in an interview?** I say where they live, not what they are. *If someone asks for the password?* I refuse and point at a reset flow.
87. **What is your strongest story?** PostgreSQL startup. It chains URL format, column type, existing tables, and seed. *Time box?* Two minutes, then offer the empty-menu story.
88. **What is your most user-visible story?** Add a person, watch the count, watch every role’s bell. *Roles?* Employee, manager, HR, admin.
89. **What is a weakness you can back up?** No automated tests, so regression risk is real. I used smaller commits to limit each change. *Not a fake weakness?* “I work too hard.”
90. **Why should we hire you, based on this repo?** I can trace a user-visible failure to a specific layer, ship a small fix, and say what I did not measure. *Proof?* The December commit list.

### Short follow-ups to reach one hundred

91. **What is Axios?** The browser HTTP library. It attaches the bearer token.
92. **What is Vite?** The frontend build tool and dev server.
93. **What is a SPA?** One HTML page. The router swaps screens without a full reload.
94. **What is a route guard?** Code that runs before a screen and redirects when the role is wrong.
95. **What is lazy loading?** Loading a screen’s JavaScript only when it is opened.
96. **What is a repository in this project?** A class that hides database queries for one entity.
97. **What is a unit of work?** One save call for the changes tracked by EF.
98. **What is a claim?** A name-value pair inside the token.
99. **What is RBAC?** Access decided by roles and permissions, not by hard-coded user names.
100. **What is a foreign key?** A column that must point at another row, such as an employee’s department.
101. **What is a unique constraint on attendance?** The same employee cannot have two attendance rows on the same date.
102. **What is pagination?** Returning a slice of a list plus the full count.
103. **What is `totalCount`?** The full match count, which can be larger than the slice.
104. **What is i18n?** User-visible text kept in string tables so the UI can change language.
105. **What is a webhook?** An HTTP call to another system, here an optional Teams test.
106. **What is Docker here?** The file that builds the API image for the host.
107. **What is a blueprint?** The file that describes the API service, the site, and the database.
108. **What is health check?** A URL the host calls to see if the process answers.
109. **What is middleware?** Code that runs on every request, such as the exception handler and authentication.
110. **What is FluentValidation?** A library that checks request objects before the handler runs.
111. **What is MediatR?** A library that sends a command object to one handler.
112. **Why keep both MediatR and service calls?** History of the codebase. I can explain both. I would not pretend it was a pure design.
113. **What is an in-memory cache used for?** Password-reset tokens.
114. **What is PKCE’s verifier?** A secret the browser created and later proves it still has.
115. **What does “portal role” mean?** The four job types, separate from a long display name in the database.
116. **What is the employee code on a Google account?** A generated code starting with G when the person did not exist yet.
117. **What is the employee code on a form-created user?** A generated code starting with E.
118. **Can two emails match the same person?** Login and Google both look up the email, so the same row is used when the email matches.
119. **What is the notification route for a new user?** The employee directory, because every role may open it.
120. **What should you say if you forget a number?** “I will not guess the percentage. I can describe the before and after behavior.”

## 8. Self-check

Answer without notes. If you cannot, re-read the cited volume. Do not score yourself as a percentage.

- Name the four roles and one screen each cannot open.
- Explain why the leave paragraph can be non-zero in words while the total is 0.
- Explain why an old token stays forbidden after a database permission change.
- Trace add-user from the button to the notification row.
- Say which measurements you refuse to invent.

## 9. Coverage of this career file

Questions with an answer: 120. Flagship stories with cause and limit: the nine defect groups plus hosting. Resume bullets: 8, none with an invented percent. Internship dates: still unknown.
