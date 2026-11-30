import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeHero } from "@/components/HomeHero";
import { HomeSetup } from "@/components/HomeSetup";
import { Container } from "@/components/ui";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <div id="setup" className="scroll-mt-4">
        <Container className="flex max-w-2xl flex-col gap-5 py-6 sm:py-10">
          <p className="m-0 text-lg text-muted">Tell us two things and we will show you what to do today, from now until one year after surgery.</p>
          <Suspense fallback={<div className="min-h-64 rounded-[14px] border border-border bg-surface" aria-busy="true" />}>
            <HomeSetup />
          </Suspense>
        </Container>
      </div>
    </>
  );
}
