# Invoice Maker

Make an invoice on your phone and send it as a PDF.

<img src="docs/screenshots/list.png" width="200" alt="All invoices"> <img src="docs/screenshots/invoice.png" width="200" alt="One invoice"> <img src="docs/screenshots/editor.png" width="200" alt="Changing an invoice"> <img src="docs/screenshots/item.png" width="200" alt="A new item">

<img src="docs/screenshots/clients.png" width="200" alt="Clients"> <img src="docs/screenshots/client.png" width="200" alt="One client"> <img src="docs/screenshots/overview.png" width="200" alt="Overview over the months"> <img src="docs/screenshots/pdf.png" width="200" alt="The printed page">

<img src="docs/screenshots/welcome.png" width="200" alt="Welcome"> <img src="docs/screenshots/list-dark.png" width="200" alt="All invoices in the dark theme"> <img src="docs/screenshots/invoice-dark.png" width="200" alt="One invoice in the dark theme"> <img src="docs/screenshots/settings.png" width="200" alt="Settings in the dark theme">

## How it works

```mermaid
flowchart TD
  list["All invoices: open, late, paid"] --> new["New invoice, with the next number"]
  new --> client["Choose a client, or add one"]
  client --> items["Add items: new ones, or sold before"]
  items --> sums["Subtotal, discount, tax and total while you type"]
  sums --> saved[("Database on the phone")]
  saved --> page["The invoice as the client will see it"]
  page --> pdf["Save or send the PDF"]
  page --> whatsapp["Message in WhatsApp"]
  page --> copy["Copy: next number, date of today"] --> new
  page --> money{"Did the money come?"}
  money -- "yes" --> paid["Mark as paid, with Undo"] --> saved
  money -- "no" --> due{"Is the due day over?"}
  due -- "yes" --> late["Late: it stands out, and a reminder is ready"] --> whatsapp
  due -- "no" --> list
  saved --> overview["Overview: billed and received in each month"]
```

The number of an invoice is used only once, and the sums are always worked out from the items.

## What it does

- Make an invoice from a saved client and items you sold before. The total changes while you type.
- Take off a discount and add a tax, both in percent.
- Show the invoice as the client will see it, and save it as a PDF.
- Show what is open, late and paid, and how much is still to come in.
- Mark an invoice as paid, with Undo.
- Write a message or a reminder for WhatsApp.
- Copy an invoice. The copy gets the next number and today's date.
- Keep clients, with everything you billed them.
- Show what you billed and what came in, month by month.
- Fill in your business, the way to pay and the days to pay by itself.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because the invoices belong to one person on one phone.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- The PDF uses the font of the phone, not the font of the app.
- The invoices are only on the phone. Save a backup in the settings now and then.
- WhatsApp gets a text. The PDF is sent from the share sheet of the phone.
- In a browser there is no file, only the print window with “Save as PDF”.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
