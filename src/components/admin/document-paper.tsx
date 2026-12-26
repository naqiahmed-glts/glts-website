import Image from "next/image";
import { inWords, lineAmounts, money, showDate } from "@/lib/crm/calc";
import { company } from "@/lib/crm/company";
import type { Doc } from "@/lib/crm/data";
import logo from "../../../public/images/brand/glts-logo.png";

/** The invoice or quotation as printed. `letterhead` leaves the top blank for pre-printed paper. */
export function DocumentPaper({ doc: d, letterhead = false }: { doc: Doc; letterhead?: boolean }) {
  const taxed = d.tax_type !== "none";
  const title = d.kind === "quotation" ? "QUOTATION" : taxed ? "SALES TAX INVOICE" : "INVOICE";
  const facts: [string, string | null][] = [
    ["Date", showDate(d.issued_on)], ["NTN #", company.ntn], ["STR No", taxed ? company.strn : null], [d.kind === "quotation" ? "Your ref" : "PO / QO ref", d.reference],
    [d.kind === "quotation" ? "Quotation No." : "Invoice No.", d.number], ["Valid until", showDate(d.valid_until)],
  ];
  const buyer: [string, string | null][] = [["Messers", d.buyer.name], ["Address", d.buyer.address], ["Telephone", d.buyer.phone], ["S.T. REG. #", d.buyer.strn], ["N.T.N. #", d.buyer.ntn]];
  return (
    <div className="overflow-x-auto print:overflow-visible" role="region" aria-label={`${title.toLowerCase()} ${d.number}`} tabIndex={0}>
    <article className="paper min-w-[44rem] p-8 text-[0.8125rem] leading-snug print:min-w-0 print:p-0">
      {letterhead ? <div aria-hidden="true" className="h-36" /> : (
        <div className="mb-6 flex items-center gap-4 border-b-2 border-leaf pb-4">
          <Image src={logo} alt="" className="size-16" sizes="64px" loading="eager" />
          <div><p className="font-display text-xl font-semibold">{company.name}</p><p>{company.address}</p><p>{company.phone}, {company.email}</p></div>
        </div>
      )}
      <h2 className="mb-5 text-center text-xl">{title}</h2>
      {d.status === "cancelled" && <p className="mb-4 text-center text-lg font-bold">CANCELLED</p>}
      <div className="mb-5 flex items-start justify-between gap-6">
        <table className="w-3/5 text-left"><tbody>
          {buyer.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th scope="row" className="w-28">{k}</th><td className="whitespace-pre-line">{v}</td></tr>)}
        </tbody></table>
        <table className="text-left"><tbody>{facts.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td className="text-right">{v}</td></tr>)}</tbody></table>
      </div>
      {d.location && <p className="mb-2 font-semibold">Location: {d.location}</p>}
      <table className="w-full text-left tabular-nums">
        <thead><tr>
          <th scope="col">Qty.</th><th scope="col" className="w-2/5">Description</th><th scope="col">UOM</th><th scope="col" className="text-right">Unit price</th><th scope="col" className="text-right">Value</th>
          {taxed && <><th scope="col" className="text-right">Tax rate</th><th scope="col" className="text-right">Sales tax</th><th scope="col" className="text-right">Total value</th></>}
        </tr></thead>
        <tbody>
          {d.items.map((item, i) => {
            const l = lineAmounts(item, d.tax_rate);
            return (
              <tr key={i}>
                <td>{money(item.quantity)}</td><td className="whitespace-pre-line">{item.description}</td><td>{item.unit}</td><td className="text-right">{money(item.price)}</td><td className="text-right">{money(l.value)}</td>
                {taxed && <><td className="text-right">{d.tax_rate}%</td><td className="text-right">{money(l.tax)}</td><td className="text-right">{money(l.total)}</td></>}
              </tr>
            );
          })}
        </tbody>
        <tbody>
          <tr className="font-bold"><td colSpan={4} className="text-right">Total (Rs)</td><td className="text-right">{money(d.subtotal)}</td>{taxed && <><td /><td className="text-right">{money(d.tax)}</td><td className="text-right">{money(d.total)}</td></>}</tr>
          <tr><td colSpan={taxed ? 8 : 5} className="text-center font-bold">{inWords(d.total)} Rupees Only</td></tr>
        </tbody>
      </table>
      {d.terms && <div className="mt-5"><p className="font-semibold">Terms and conditions</p><p className="whitespace-pre-line">{d.terms}</p></div>}
      <div className="mt-20 w-72 break-inside-avoid border-t border-[#111] pt-1"><p className="font-semibold">Signature</p><p>For, {company.name}</p></div>
    </article>
    </div>
  );
}
