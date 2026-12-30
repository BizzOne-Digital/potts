import { EmptyState } from "@/components/admin/parts";
import { ButtonLink } from "@/components/common/ButtonLink";

export default function AdminNotFound() {
  return <EmptyState title="Record not found" text="It may have been deleted."><ButtonLink href="/admin/dashboard">Back to dashboard</ButtonLink></EmptyState>;
}
