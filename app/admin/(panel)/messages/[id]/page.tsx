import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { MessageActions } from "@/components/admin/MessageActions";
import { AdminHeading, Panel } from "@/components/admin/parts";
import { NotificationPanel } from "@/components/admin/QuoteManager";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { getMessage } from "@/lib/data/admin";
import { formatDate, telHref } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const message = await getMessage((await params).id);
  if (!message) notFound();
  const link = "font-medium text-fire-dark underline underline-offset-4 break-all";
  const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
  return (
    <>
      <AdminHeading title={message.subject} text={`Received ${formatDate(message.createdAt, true)} ET`} back={{ href: "/admin/messages", label: "All messages" }}>
        <a href={mailto} className={buttonVariants({ variant: "navy" })}>Reply by email</a>
        <MessageActions message={message} />
        <DeleteButton url={`/api/admin/messages/${message.id}`} title="Delete this message?" text="It will be permanently deleted. To keep a record, archive it instead." success="Message deleted." redirectTo="/admin/messages" />
      </AdminHeading>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
        <Panel><p className="text-lg leading-relaxed break-words whitespace-pre-line">{message.message}</p></Panel>
        <div className="space-y-6">
          <Panel title="From">
            <p className="font-semibold break-words text-deep">{message.fullName}</p>
            <p className="mt-2"><a href={mailto} className={link}>{message.email}</a></p>
            {message.phone ? <p className="mt-2"><a href={telHref(message.phone)} className={link}>{message.phone}</a></p> : null}
          </Panel>
          <NotificationPanel status={message.emailStatus} endpoint={`/api/admin/messages/${message.id}/notify`} />
        </div>
      </div>
    </>
  );
}
