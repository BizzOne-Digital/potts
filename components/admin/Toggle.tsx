export function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-5 shrink-0 accent-fire" />
      <span><span className="block font-semibold text-deep">{label}</span>{hint ? <span className="block text-sm text-slate">{hint}</span> : null}</span>
    </label>
  );
}
