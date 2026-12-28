# Invoice Maker: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Invoices are written by hand or in a chat message. Sums are wrong, numbers are used twice and the result does not look serious to the client.

**Users.** Owners of small businesses and freelancers who bill a few clients a month and have no accounting software.

**Goal.** A correct, clean one-page invoice, ready to send in under two minutes.

## 2. User stories

- As a shop owner I type what I sold, and the app does the sums, so I make no mistakes.
- As a freelancer I send a clean PDF, so my client takes me seriously.
- As a returning user I start the next invoice with my name and the next number already filled in.
- As a freelancer I see at once who has not paid, and send a polite reminder.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Edit the business, the client and the invoice number. | Every change is saved by itself and still there after the app is closed and opened again. | Browser check |
| FR-2 | Add, change and remove items with a name, a quantity and a price. | A new item starts with quantity 1. Removing one leaves the others, and can be undone. | Browser check |
| FR-3 | Take a discount and a tax in percent. | 10 % off Rs 19,500 gives Rs 17,550. The tax is added after the discount. | Unit test and browser check |
| FR-4 | Show the total while the person types. | The total changes with every key, without a “calculate” button. | Browser check |
| FR-5 | Count letters, minus numbers and empty fields as zero. | “abc” or “-1000” as a price adds nothing to the total. | Unit test and browser check |
| FR-6 | Save the invoice as a PDF. | The page has the names, the days, the items, the discount, the tax and the total. It has no buttons and no empty lines. On a phone the share sheet opens. | Unit test for the page; browser check for printing. The share sheet is not checked on a phone yet |
| FR-7 | Keep all invoices in a list. | The newest is on top, each with client, number, day, total and state. | Browser check |
| FR-8 | Start a new invoice. | It gets the highest number plus one, the saved business and the usual days to pay. | Browser check |
| FR-9 | Delete an invoice after a question. | “Cancel” keeps it. | Browser check |
| FR-10 | Tell open, late and paid invoices apart. | An invoice is late from the day after its due day. The sums at the top follow. | Unit test and browser check |
| FR-11 | Mark an invoice as paid. | “Undo” and “It is not paid yet” take it back. The page then carries the word PAID. | Unit test and browser check |
| FR-12 | Find invoices. | By state, and by client, number or item, without looking at capitals. | Unit test and browser check |
| FR-13 | Refuse an invoice number that is already used. | It cannot be saved until it is changed. | Unit test and browser check |
| FR-14 | Copy an invoice. | Same client and items, the next number, today's date, not paid. | Browser check |
| FR-15 | Keep clients with an address and a WhatsApp number. | A client typed in an invoice is saved. One name is saved once. Deleting a client leaves their invoices as they are. | Unit test and browser check |
| FR-16 | Offer items that were sold before. | One tap fills in the name and the newest price. | Unit test and browser check |
| FR-17 | Write a message for WhatsApp. | An open invoice gets a short note, a late one a reminder, a paid one a thank you. | Unit test and browser check. Not checked with WhatsApp on a phone yet |
| FR-18 | Show each month. | Billed counts in the month of the invoice, received in the month of the payment. | Unit test and browser check |
| FR-19 | Throw away a new invoice that is left empty. | Opening and leaving “New invoice” adds nothing to the list. | Unit test and browser check |
| FR-20 | Welcome a new person, who starts empty or with examples. | “Start” leaves no example behind, and never deletes the invoices of someone who used version 1. | Browser check for a new installation. The change of an old database was tried separately |
| FR-21 | Save, delete and restore all data. | After deleting and restoring, the list and the sums are the same. | Browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Total = sum of (quantity × price) × (1 − discount / 100) × (1 + tax / 100), in whole rupees.
- The printed subtotal, discount, tax and total always add up exactly.
- A discount above 100 counts as 100, so a total is never negative.
- Invoice numbers are shown with at least four digits: 0027.
- An invoice without a client or without items is “not finished”. It counts in no sum.
- An invoice keeps the business and the client as they were when it was made.
- When the date of an invoice moves, its due day moves with it.

## 5. Data

| Table | Content |
|---|---|
| clients | id, name (one row for each name, capitals do not matter), details, phone |
| invoices | id, number, sender and sender details, how to pay, client_id, client and client details, issued_on, due_on, paid_on, discount, tax, note |
| invoice_items | id, invoice_id, name, quantity, price. Deleted together with the invoice |
| business | one row at most: name, details, how to pay, days to pay, usual tax, and whether only examples are saved |

The welcome pages offer a few invented examples to look around. “Start” removes them.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- A logo and your own colours on the page
- Part payments
- Tax reports for an office
- Several currencies
- Sending by email from the app itself

## 8. Known limits

- The PDF uses the font of the phone, not the font of the app.
- An invoice has one tax for all its items.
- WhatsApp gets a text. The PDF is sent from the share sheet of the phone.
- In a browser there is no file, only the print window with “Save as PDF”.
