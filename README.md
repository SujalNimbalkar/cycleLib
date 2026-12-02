# Cycle Bank

Community bicycle-sharing management for village schools. Teachers register
students and bicycles, issue/return bicycles by scanning printed QR codes,
track maintenance and spending, and view reports — all from a browser.
Students never log in; they carry a physical membership card.

This is a **multi-tenant product**: any number of schools can share one
deployment and one Firebase project, each fully isolated under its own
`schools/{schoolId}` document tree. A new school signs up itself at
`/signup` — no developer or existing account is needed to onboard a new
customer.

## Tech stack

Next.js (App Router, TypeScript) · Tailwind CSS + shadcn/ui · Firebase
Authentication, Firestore, Storage · `html5-qrcode` / `qrcode` · react-hook-form
+ zod · Recharts · Vercel (hosting) + Firebase (auth/db/storage).

---

## 1. Local setup

```bash
npm install
cp .env.example .env.local   # fill in after Stage 2 below
npm run dev
```

The app runs at http://localhost:3000. Until a real Firebase project is wired
up (below), pages that touch Firestore/Auth will show a clear "missing
environment variables" error when actually used — the app still builds and
the login page renders.

## 2. Set up a Firebase project (one-time)

1. Create a project at https://console.firebase.google.com.
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → Create database (production mode, pick a region
   close to your users).
4. **Storage** → Get started (used for maintenance before/after photos).
5. **Project settings → General → Your apps** → add a Web app. Copy the
   config values into `.env.local`'s `NEXT_PUBLIC_FIREBASE_*` keys.
6. **Project settings → Service accounts** → Generate new private key.
   This downloads a JSON file — copy its `project_id`, `client_email`, and
   `private_key` into `.env.local`'s `FIREBASE_ADMIN_*` keys. Keep the
   `\n` sequences in the private key as literal `\n` in the env file (a
   single-line string); never commit this file or the downloaded JSON.
7. Deploy security rules and indexes (requires the Firebase CLI):
   ```bash
   npm install -g firebase-tools   # if you don't have it
   firebase login
   firebase use --add              # select your project
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
8. Visit `/signup`, enter a school name and your own name/email/password —
   this creates the school (tenant) and its first admin account in one step,
   and signs you straight in. No manual Firebase Console account creation is
   needed; every subsequent teacher for that school is added in-app via
   Settings → Teachers → Add teacher.

## 3. Firestore data model

Every collection below is nested under `schools/{schoolId}/...` — each school
is a fully separate document tree, isolated by the `schoolId` custom claim on
each user's Firebase Auth token (set at signup/teacher-creation time), not by
a query filter. See `firestore.rules`.

| Collection | Key fields |
|---|---|
| `schools/{schoolId}` | `name`, `createdAt` |
| `schools/{schoolId}/users` | `name`, `email`, `role` (`admin`\|`teacher`), `schoolId`, `createdAt` |
| `schools/{schoolId}/students` | `studentId` (doc id, `STU-0001`), `name`, `class`, `school`, `village`, `guardianName`, `guardianContact`, `address`, `status` (`Active`\|`Inactive`), `qrIdentifier`, `activeTransactionId`, `registrationDate`, `createdAt` |
| `schools/{schoolId}/bicycles` | `bicycleId` (doc id, `CB-001`), `brand`, `model`, `type`, `condition`, `location`, `acquisitionType`, `donorName`, `status` (`Available`\|`Borrowed`\|`Maintenance`\|`Inactive`), `qrIdentifier`, `activeTransactionId`, `createdAt` |
| `schools/{schoolId}/transactions` | `studentId`, `bicycleId`, `issueDate`, `expectedReturnDate`, `actualReturnDate`, `issuedBy`, `returnedBy`, `issueCondition`, `returnCondition`, `status` (`active`\|`completed`), `rentalFee`, `notes` |
| `schools/{schoolId}/maintenance` | `bicycleId`, `category`, `description`, `reportedDate`, `reportedBy`, `repairDate`, `repairCost`, `serviceProvider`, `status` (`Pending`\|`In Progress`\|`Completed`), `photographs` (`{before: string[], after: string[]}`), `notes` |
| `schools/{schoolId}/counters` | Internal only — atomic sequence docs (`studentCounter`, `bicycleCounter`) backing the auto-generated IDs above. |

`firestore.rules` / `storage.rules` restrict every path to signed-in users
whose `schoolId` and `role` (`admin`\|`teacher`) custom claims match (see
`lib/firebase/session.ts` and `users.service.ts` for how those claims are
set). `firestore.indexes.json` has the composite indexes the list/filter
pages need.

## 4. Deploying

**Vercel** (the app):
1. Push this repo to GitHub.
2. Import it in Vercel.
3. Add the same environment variables from `.env.local` in Vercel's Project
   Settings → Environment Variables (for the `FIREBASE_ADMIN_PRIVATE_KEY`,
   paste it with literal `\n`s, same as locally).
4. Deploy.

**Firebase** (auth/db/storage): already live once you completed Section 2 —
nothing further to deploy there beyond rules/indexes, which you redeploy with
the same `firebase deploy --only firestore:rules,firestore:indexes,storage`
command whenever `firestore.rules`, `firestore.indexes.json`, or
`storage.rules` change.

## 5. Testing checklist

Work through these against a real Firebase project (or the Firestore/Auth
emulators) before relying on this in a school:

- [ ] Sign up a new school at `/signup`; confirm it signs you straight in.
      Sign out; confirm every `/students`, `/bicycles`, etc. route redirects
      to `/login` when signed out.
- [ ] Sign up a *second* school with a different email; confirm its
      dashboard/students/bicycles are empty (no data from the first school
      is visible) — this is the core multi-tenant isolation guarantee.
- [ ] Settings → Teachers → Add teacher; sign in as that new teacher; confirm
      they see the same school's data as the admin who invited them.
- [ ] Register a student; confirm its `STU-00xx` ID, QR download, and the
      bulk "Print cards" page all work.
- [ ] Register several bicycles quickly in a row; confirm `CB-001`, `CB-002`…
      IDs never collide or skip. Check the bulk "Print labels" page.
- [ ] Open `/scanner` on a phone browser; scan a printed student card and a
      bicycle label; confirm both decode and look up correctly. Confirm the
      manual-ID fallback works if the camera is unavailable.
- [ ] Issue a bicycle to an Active student with no existing loan — succeeds.
- [ ] Try to issue the same bicycle again before it's returned — blocked with
      a clear error (duplicate-issue prevention).
- [ ] Try to issue a second bicycle to a student who already has one on loan
      — blocked (double-borrow prevention). Try doing this from two browser
      tabs at nearly the same time to confirm the server-side guard, not just
      the UI, catches it.
- [ ] Try to issue a bicycle currently marked Maintenance or Inactive —
      blocked.
- [ ] Return that bicycle with no damage — it becomes Available again and the
      transaction is marked completed.
- [ ] Return a bicycle flagged as damaged — it becomes Maintenance and a
      linked, Pending maintenance record appears automatically.
- [ ] Create a manual maintenance report from `/maintenance/new` for a
      bicycle not currently on loan.
- [ ] Open a maintenance record, upload a before and an after photo, fill in
      cost/provider, and mark it Completed — confirm the bicycle becomes
      Available again only after that save.
- [ ] Transactions page: filter by student, bicycle, status, and date range;
      export to CSV and open it in a spreadsheet.
- [ ] Reports page: change the date range and confirm the stat cards and
      charts (monthly trend, most-borrowed bicycles, village participation)
      change accordingly; export the two CSVs.
- [ ] Dashboard: after an issue/return/maintenance-completion cycle, confirm
      every widget reflects the change on a fresh load.
- [ ] Resize the browser (or use real devices) to confirm the sidebar is full
      on desktop, icon-only on tablet widths, and a hamburger menu on mobile.

## 6. Project structure

See the inline comments in `lib/firebase/session.ts`, `lib/services/
transactions.service.ts`, and `middleware.ts`→`proxy.ts` for the auth and
atomic-transaction design. Service files under `lib/services/` are the only
code that talks to Firestore/Storage directly; UI components call them only
through the Server Actions in `app/(dashboard)/actions/`.
