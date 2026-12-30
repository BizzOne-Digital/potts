"use client";

import { Button } from "@/components/ui/button";

export default function WebsiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container-site section text-center">
      <h1 className="text-title">This page could not be loaded</h1>
      <p className="mt-3 text-lg text-slate">Please try again. If it keeps happening, call or email us and we will help directly.</p>
      <Button className="mt-7" onClick={reset}>Try again</Button>
    </section>
  );
}
