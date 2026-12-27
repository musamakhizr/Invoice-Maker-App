# Invoice Maker: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        the rules and sums, as plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
  src/pdf/           the printed page
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### The invoice page is plain HTML

`src/pdf/invoiceHtml.ts` turns an invoice into HTML, so the same page works for the phone PDF and for the browser print window, and a unit test can read it.

### Typed names are escaped in the HTML

A client named `<b>` must appear as text and never as code.

### Two screens without a navigation library

A list and an editor need one piece of state. A router pays off from about the third screen.

### Two files for one job: `savePdf.ts` and `savePdf.web.ts`

In a browser expo-print prints the page on screen. The web file prints only the invoice.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
