# Return Desk

[Open the live register](https://return-desk-qhab.onrender.com/)

A campus lost and found register with 72 fictional records, a verified handover queue and repeatable search and sort experiments. This AI-assisted reference is for studying the individual DSA practical. The student must write and explain the assessed algorithms.

## Local run

Use Node.js 24. The app and its algorithm checks have no package dependencies. Run these commands from the repository root.

    node desk.cjs --test
    node desk.cjs

Open http://127.0.0.1:3000 in a browser. The server prints a temporary local key. The review form is under Review. Keep the terminal, key and .private directory outside Git. A restart preserves local records but changes the temporary key.

## Walkthrough

1. Open R101. Compare the Lab 3 calculator to the Bookshop calculator. Search for R105 by ID for a case with no match.
2. Create an item with made-up details. Edit it, delete it, then use Undo delete.
3. Choose R102 in a visitor browser. Give a fictional distinguishing detail. Open Review in a second browser, enter the key there, check the clue and confirm the handover. Refresh My claims in the visitor browser.
4. Open Timings and run both sorts and the two ID searches on the same datasets. Counts should match the test output, though timings vary.

## Implementation

Chain stores the register in a doubly linked list. Index uses linear probing and tombstones. Register.search scans partial names or categories and performs exact ID lookup. Register.matches checks the category, date, name and place. The order function uses stable insertion or last-swap bubble sort. Line is a circular queue and Undo is a linked stack. SQLite saves the board between requests. No SQL search or sort substitutes for the assessed algorithms.

## Browser checks

For the optional browser test, install Google Chrome, then run the following commands.

    npm install --no-save --package-lock=false playwright
    node verify.cjs

The test uses separate visitor and reviewer contexts with a temporary database and a one-run key. It checks reporting, editing, deletion, undo, the review gate, approval, mobile width, benchmarks and restart persistence. Screenshots of fictional records are saved to a sibling rdshots directory. This test does not change the public service.

## Deployment

The public demo uses Render in Singapore. Keep .private/, .env, credentials and personal reports outside version control. Run one Node 24 Web Service using the repository root, build command node --version, start command node desk.cjs, and HOST set to 0.0.0.0. Set REVIEW_KEY privately using 32 random alphanumeric characters. Let the host supply PORT. Use HTTPS. On an ephemeral host, a redeploy or restart can remove all changes. Use fictional clues only. The service owner can retrieve the active key from Environment in the Render dashboard.
