# Invoice Maker: requirements

Version 1.0, 27 December 2026

## 1. Purpose

**Problem.** Invoices are written by hand or in a chat message. Sums are wrong, numbers are used twice and the result does not look serious to the client.

**Users.** Owners of small businesses and freelancers who bill a few clients a month and have no accounting software.

**Goal.** A correct, clean one-page invoice, ready to send in under two minutes.

## 2. User stories

- As a shop owner I type what I sold, and the app does the sums, so I make no mistakes.
- As a freelancer I send a clean PDF, so my client takes me seriously.
- As a returning user I start the next invoice with my name and the next number already filled in.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Edit the business name, the client and the invoice number. | Every change is still there after the app is closed and opened again. | Browser check |
| FR-2 | Add and remove lines with a name, a quantity and a price. | “Add item” gives an empty line with quantity 1. “×” removes only that line. | Browser check |
| FR-3 | Take a discount in percent. | 10 % on Rs 19,500 gives Rs 17,550. | Unit test and browser check |
| FR-4 | Show the total while the person types. | The total changes with every key, without a “calculate” button. | Browser check |
| FR-5 | Count letters, minus numbers and empty fields as zero. | “abc” or “-1000” as a price adds nothing to the total. | Unit test and browser check |
| FR-6 | Save the invoice as a PDF. | The page has the names, the lines, the discount and the total. It has no buttons and no empty lines. On a phone the share sheet opens. | Unit test for the page; browser check for printing. The share sheet is not checked on a phone yet |
| FR-7 | Keep all invoices in a list. | The newest is on top, each with client, number and total. | Browser check |
| FR-8 | Start a new invoice. | It gets the highest number plus one, and the sender of the latest invoice. | Browser check |
| FR-9 | Delete an invoice. | It needs two taps within four seconds. | Browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Total = sum of (quantity × price) × (1 − discount / 100), rounded once, at the end, to whole rupees.
- The printed subtotal, discount and total always add up exactly.
- A discount above 100 counts as 100, so a total is never negative.
- Invoice numbers are shown with at least four digits: 0027.

## 5. Data

| Table | Content |
|---|---|
| invoices | id, number, sender, client, discount |
| invoice_items | id, invoice_id, name, quantity, price. Deleted together with the invoice |

The first start adds a few invented examples, so the screen is not empty.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a red message says so. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 1

- Tax, due dates and payment status
- A logo and brand colours
- Several currencies
- Sending by email from the app itself

## 8. Known limits

- The PDF uses the font of the phone, not the font of the app.
- The same invoice number can be typed twice. The app does not stop it.
- In a browser there is no file, only the print window with “Save as PDF”.
