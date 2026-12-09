# BINUS Sports Facility Booking System

A front-end student project prototype inspired by the general layout patterns of a university student portal. It is **not an official BINUS website or service**.

## Run the project

1. Extract `binus_sports_facility_booking.zip`.
2. Open the extracted folder in Visual Studio Code.
3. Open `index.html` in a browser, or install the VS Code extension **Live Server** and click **Go Live**.
4. Use one of the demo accounts below.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | student@binus.ac.id | student123 |
| Lecturer | lecturer@binus.ac.id | lecturer123 |
| Staff | staff@binus.ac.id | staff123 |
| Administrator | admin@binus.ac.id | admin123 |

These are fictional demo credentials. Do not use real BINUS credentials.

## Features included

- Demo login for Student, Lecturer, Staff, and Administrator.
- Dashboard and facility overview.
- Four facility types: Basketball, Futsal, Volleyball, and Badminton.
- Booking form with date/time validation.
- Operating hours validation: 06:00–19:00.
- Prevents overlapping confirmed bookings for the same facility.
- Booking ID generation and confirmation.
- Booking history and cancellation.
- Admin facility status management.
- Admin schedule overview.
- Monthly summary and CSV report export.
- Local browser storage using `localStorage`.

## Important prototype limitations

This version is a browser-only prototype:
- Login is demo-only and is not secure authentication.
- Data is stored in the current browser's localStorage, not a shared database.
- Different group members' browsers will **not** automatically share booking data.
- Live Share lets teammates collaborate on code; it does not create a shared production database.
- For a real multi-user system, connect a backend and database (for example, Supabase or Firebase), implement secure authentication, and define access rules.

## Suggested four-person work split

1. **Member 1 – Project coordinator / Dashboard:** `index.html` dashboard structure and navigation.
2. **Member 2 – UI / Styling:** `style.css`, responsive layout, colors, and accessibility.
3. **Member 3 – Booking features:** booking validation, overlap checking, cancellation in `script.js`.
4. **Member 4 – Admin / Reports / QA:** facility management, reports, CSV export, and testing.

Avoid having everyone edit the same section of the same file simultaneously. Agree on file ownership, communicate before merging large changes, and keep a backup in GitHub.

## Collaborating with Live Share

1. All members install Visual Studio Code.
2. The host opens this project folder in VS Code.
3. Install Microsoft's **Live Share** extension.
4. Sign in when prompted and choose **Share** / **Share Session** from the Live Share status controls.
5. Copy the invitation link and send it privately to the three teammates.
6. Teammates open the link and join the session.
7. The host can allow guests to edit files. Share only with trusted group members.
8. Use GitHub as the durable project backup. Live Share is for a live working session, not a replacement for version control.

## Suggested GitHub workflow

- Create one private repository for the group.
- Add all teammates as collaborators.
- Commit changes with clear messages, e.g. `Add booking form validation`.
- Pull the latest changes before starting work.
- If two people edit the same lines, resolve the merge conflict together.

## Project structure

```text
binus_sports_facility_booking/
├── index.html
├── style.css
├── script.js
└── README.md
```
