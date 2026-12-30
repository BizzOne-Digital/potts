"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";

export interface FilterOption {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

/** Keeps search and filters in the URL, so results can be refreshed, shared and exported. */
export function FilterBar({ placeholder, filters }: { placeholder: string; filters: FilterOption[] }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const params = new URLSearchParams(useSearchParams()?.toString());
  const [pending, startTransition] = useTransition();

  const apply = (form: HTMLFormElement) => {
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(form)) if (typeof value === "string" && value.trim()) query.set(key, value.trim());
    const search = query.toString();
    startTransition(() => router.push(search ? `${pathname}?${search}` : pathname));
  };

  return (
    <form
      key={params.toString()}
      role="search"
      aria-busy={pending}
      className="mb-5 flex flex-col gap-3 md:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-slate" aria-hidden />
        <Input name="q" type="search" aria-label={placeholder} placeholder={placeholder} defaultValue={params.get("q") ?? ""} maxLength={100} className="pl-11" />
      </div>
      {filters.map((filter) => (
        <Select key={filter.name} name={filter.name} aria-label={filter.label} defaultValue={params.get(filter.name) ?? ""} className="md:w-48" onChange={(event) => event.currentTarget.form && apply(event.currentTarget.form)}>
          {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      ))}
      <Button type="submit" variant="navy" loading={pending} className="min-h-12">Search</Button>
    </form>
  );
}
