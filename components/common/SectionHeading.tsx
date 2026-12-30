import { cn } from "@/lib/utils/cn";

export function AccentBar({ className }: { className?: string }) {
  return <span aria-hidden className={cn("mb-5 block h-1 w-14 bg-fire", className)} />;
}

export function SectionHeading({ title, text, light, className }: { title: string; text?: string; light?: boolean; className?: string }) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <AccentBar />
      <h2 className={cn("text-title", light && "text-white")}>{title}</h2>
      {text ? <p className={cn("mt-3 text-lg leading-relaxed text-pretty", light ? "text-[#c9d6e1]" : "text-slate")}>{text}</p> : null}
    </div>
  );
}
