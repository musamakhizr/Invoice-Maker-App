# Invoice Maker: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        sums, states, months and messages: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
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

### An invoice is a copy, not a link

An invoice keeps the names, addresses and the way to pay as text. If a client moves or the shop gets a new name, old invoices still say what was sent. `client_id` only connects them for the sums, and becomes empty when the client is deleted.

### The state is worked out, not stored

Only `paid_on` is saved. Late, open and not finished follow from the days and the content, so an invoice becomes late at midnight without anybody changing it.

### The editor saves by itself

A call in between or an empty battery must not cost an invoice. So there is no “Save” for the whole invoice, and the row exists from the first moment. A new one that is left empty is thrown away again. Each small form still has its own “Save”, so half a number never lands in an invoice.

### “Start” deletes examples, never invoices

The database remembers whether it holds nothing but the invented examples. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### Two files for one job: `savePdf.ts` and `savePdf.web.ts`

In a browser expo-print prints the page on screen. The web file prints only the invoice.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
