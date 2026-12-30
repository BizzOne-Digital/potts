import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { AdminHeading, Panel } from "@/components/admin/parts";
import { QuoteManager } from "@/components/admin/QuoteManager";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { getQuote } from "@/lib/data/admin";
import { formatDate, telHref } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Quote details" };

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-[11rem_1fr]">
      {rows.filter(([, value]) => value).map(([label, value]) => (
        <div key={label} className="contents"><dt className="text-slate max-sm:-mb-3 max-sm:text-sm">{label}</dt><dd className="font-medium break-words whitespace-pre-line text-deep [overflow-wrap:anywhere]">{value}</dd></div>
      ))}
    </dl>
  );
}

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const quote = await getQuote((await params).id);
  if (!quote) notFound();
  const card = quote.sdCard;
  const link = "text-fire-dark underline underline-offset-4";
  const mailto = `mailto:${quote.email}?subject=${encodeURIComponent(`Your quote request ${quote.reference}`)}`;
  return (
    <>
      <AdminHeading title={quote.fullName} text={`${quote.reference}, received ${formatDate(quote.createdAt, true)} ET`} back={{ href: "/admin/quotes", label: "All quotes" }}>
        <a href={mailto} className={buttonVariants({ variant: "navy" })}>Email customer</a>
        <DeleteButton url={`/api/admin/quotes/${quote.id}`} title="Delete this quote request?" text="The customer's details and your notes will be permanently deleted. To keep a record, archive it instead." success="Quote request deleted." redirectTo="/admin/quotes" />
      </AdminHeading>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-6">
          <Panel title="Customer"><Details rows={[["Email", <a key="email" href={mailto} className={link}>{quote.email}</a>], ["Phone", <a key="phone" href={telHref(quote.phone)} className={link}>{quote.phone}</a>]]} /></Panel>
          <Panel title="Request">
            <Details rows={[["Service", quote.serviceName], ["Device brand", quote.deviceBrand], ["Device model", quote.deviceModel], ["Programming area", quote.location], ["Counties", quote.counties], ["Agencies of interest", quote.agencies], ["Requirements", quote.requirements], ["Notes", quote.notes]]} />
          </Panel>
          {card ? <Panel title="SD card order"><Details rows={[["Scanner model", card.scannerModel], ["Quantity", card.quantity], ["Ship to", [card.addressLine1, card.addressLine2, `${card.city}, ${card.state} ${card.zip}`].filter(Boolean).join("\n")]]} /></Panel> : null}
        </div>
        <QuoteManager quote={quote} />
      </div>
    </>
  );
}
