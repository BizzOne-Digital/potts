import { cn } from "@/lib/utils/cn";

const control =
  "w-full rounded-md border border-[#8a9ba8] bg-white px-3.5 text-base text-charcoal shadow-[inset_0_1px_1px_rgb(7_31_53/0.03)] transition-colors placeholder:text-[#6b7c88] hover:border-navy focus:border-navy focus:outline-3 focus:outline-offset-0 focus:outline-[#2f7fc4]/35 disabled:bg-mist disabled:text-slate aria-invalid:border-fire aria-invalid:bg-[#fdf6f6]";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-12", className)} {...props} />;
}
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 resize-y py-3 leading-relaxed", className)} {...props} />;
}
export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(control, "h-12", className)} {...props} />;
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  /** Receives the ids and state that tie the control to its label, hint and error. */
  children: (props: { id: string; "aria-invalid": true | undefined; "aria-describedby": string | undefined; "aria-required": true | undefined }) => React.ReactNode;
}

export function Field({ id, label, required, optional, hint, error, className, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-semibold text-deep">
        {label}
        {required ? <span className="text-fire" aria-hidden> *</span> : null}
        {optional ? <span className="font-normal text-slate"> (optional)</span> : null}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, "aria-required": required || undefined })}
      {hint ? <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate">{hint}</p> : null}
      {error ? <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-fire-dark">{error}</p> : null}
    </div>
  );
}
