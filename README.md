# Invoice Maker

Make an invoice on your phone and send it as a PDF.

<img src="docs/screenshots/editor.png" width="260" alt="Editing an invoice"> <img src="docs/screenshots/list.png" width="260" alt="All invoices"> 

## What it does

- Edit the business name, the client and the invoice number.
- Add and remove lines with a name, a quantity and a price.
- Take a discount in percent.
- Show the total while the person types.
- Count letters, minus numbers and empty fields as zero.
- Save the invoice as a PDF.
- Keep all invoices in a list.
- Start a new invoice.
- Delete an invoice.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- The PDF uses the font of the phone, not the font of the app.
- The same invoice number can be typed twice. The app does not stop it.
- In a browser there is no file, only the print window with “Save as PDF”.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
