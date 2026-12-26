# CRM guide

Open `/admin` and sign in. Everyone uses the same login, so everyone with it can see salaries, and the CRM does not record who made a change.

## Before you start

1. Run `supabase/crm.sql` once in Supabase: SQL Editor > New query > paste > Run.
2. **Accounts:** enter the opening balance of each account. The four current accounts are already there.
3. **Clients:** add each client with its NTN, sales tax number, payment days and the tax it deducts.
4. **Staff and loans:** add staff and their monthly salaries. For loans that already exist, see below.
5. **First numbers:** type the number of the first quotation and the first invoice of each type yourself. After that the next number is filled in.

## Every day

| To do this | Go to |
|---|---|
| Quote a client | Quotations > New quotation. Use "Create invoice from this" when it is accepted. |
| Invoice a client | Invoices > New invoice. Choose GST (goods), SRB (services) or Cash (no tax). |
| Print on letterhead paper | Open the invoice > Print or PDF > Leave space for letterhead |
| Start the payment days | Open the invoice > Mark as submitted |
| Record a client's payment, full or part | Open the invoice > Record payment |
| Close a few rupees that will not be paid | Open the invoice > Write off, after a payment |
| Record an expense or other money in | Cash flow > Add an entry |
| Move money between accounts | Cash flow > type "Transfer between accounts". One entry covers both accounts. |
| Pay salaries | Salaries > Create salary sheet, then open a name. Pay in as many parts as you like. |
| Give a loan, or take a repayment | Staff and loans > the person |
| Take a loan out of a salary | Salaries > the person > Loan deduction |

Payments, salaries and loans appear in the cash flow by themselves. Do not enter them there again.

## Good to know

- Values and taxes are rounded to whole rupees on each line, so printed totals always add up.
- "Receivable" is the invoice total less the tax the client is expected to deduct. You can change both percentages on each invoice.
- Wrong entries can be removed, and unpaid invoices cancelled. Both stay in the database but no longer count.
- An invoice or salary cannot be paid more than its balance.
- **Loans from before the CRM:** record each as a loan given, dated before your first entry, and add the same amount to that account's opening balance. The balance then stays right.
- **Unpaid invoices from before the CRM:** add them with their old numbers and dates.
- **Backups:** the accounts exist only in Supabase. Use a plan with daily backups, or export the tables regularly.
