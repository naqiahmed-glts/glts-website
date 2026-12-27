# CRM guide

Open `/admin` and sign in. Everyone uses the same login, so everyone with it can see salaries, and the CRM does not record who made a change.

## Before you start

1. Run `supabase/crm.sql` once in Supabase: SQL Editor > New query > paste > Run. Then do the same with `supabase/stock.sql`.
2. **Accounts:** enter the opening balance of each account. The four current accounts are already there.
3. **Clients:** add each client with its NTN, sales tax number, and payment days.
4. **Staff and loans:** add staff and their monthly salaries. For loans that already exist, see below.
5. **Stock:** add each item with the quantity you have now and what it cost.
6. **First numbers:** type the number of the first quotation and the first invoice of each type yourself. After that the next number is filled in.

## Every day

| To do this | Go to |
|---|---|
| Quote a client | Quotations > New quotation. Use "Create invoice from this" when it is accepted. |
| Invoice a client | Invoices > New invoice. Choose GST (goods), SRB (services) or Cash (no tax). |
| Print on letterhead paper | Open the invoice > Print or PDF > Leave space for letterhead |
| Start the payment days | Open the invoice > Mark as submitted |
| Record a client's payment, full or part | Open the invoice > Record payment |
| Close a few rupees that will not be paid | Open the invoice > Write off, after a payment |
| Add bought items to stock, or record items used | Stock > the item > Change stock |
| Correct stock after a count | Stock > the item > "Counted: set to this number" |
| Sell from stock | On the invoice, choose the item under "From stock" |
| Record an expense or other money in | Cash flow > Add an entry |
| Move money between accounts | Cash flow > type "Transfer between accounts". One entry covers both accounts. |
| Pay salaries | Salaries > Create salary sheet, then open a name. Pay in as many parts as you like. |
| Give a loan, or take a repayment | Staff and loans > the person |
| Take a loan out of a salary | Salaries > the person > Loan deduction |

Payments, salaries and loans appear in the cash flow by themselves. Do not enter them there again.

## Stock and the website

- Each item has "Show on website". If it is on, the item appears on the public `/products` page as soon as you save it.
- Visitors see the name, brand, part number, category, description, photo and "In stock" while there is some left. They never see the quantity, cost, selling price, shelf or notes.
- A sold-out item stays listed without "In stock", so people can still ask for it.
- Saving an invoice takes its stock items out. Editing or cancelling the invoice puts them back. Quotations do not change stock.
- An invoice cannot take more than there is.
- Buying stock does not move money. Record the payment in Cash flow.

## Assistant

Type a question on the Assistant page, such as "Who owes us the most?" or "What did we spend on petrol in November?"

- It only reads. It cannot add, change, send or delete anything.
- The CRM works out the figures and the AI words the answer. It can still misread a question, so use the links under each answer to check before you act.
- It does not see salaries, staff loans, client contact details, tax numbers, notes or website requests. Cash entries that mention a salary, wages, payroll or a loan are left out too, so its spending totals can be lower than the Expenses page.
- The question and the records needed for the answer, such as client names and amounts, are sent to Groq, a company in the USA. Turn on Zero Data Retention in Groq under Data Controls.
- Groq's free plan limits use per minute and per day. If the limit is reached, the page says when to try again.

## Good to know

- Values and taxes are rounded to whole rupees on each line, so printed totals always add up.
- "Receivable" is the invoice total less the tax the client is expected to deduct. Set both percentages on the invoice; the next invoice of the same type for that client starts with the same ones.
- Wrong entries can be removed, and unpaid invoices cancelled. Both stay in the database but no longer count.
- An invoice or salary cannot be paid more than its balance.
- **Loans from before the CRM:** record each as a loan given, dated before your first entry, and add the same amount to that account's opening balance. The balance then stays right.
- **Unpaid invoices from before the CRM:** add them with their old numbers and dates.
- **Backups:** the accounts exist only in Supabase. Use a plan with daily backups, or export the tables regularly.
