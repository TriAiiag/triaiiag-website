import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "AI Engineering",
  description:
    "Internal AI engineering research and source-level model routing, ensemble and gateway prototypes. Operational validation is not established; not a public API.",
};

export default function AiEngineeringPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <span className="pill pill--engineering">AI Engineering</span>
          <h1 className="mt-5 max-w-3xl font-serif text-3xl font-bold text-foreground sm:text-4xl">
            AI engineering, in service of our own systems.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            Our internal engineering work includes source-level implementations
            of model routing, provider clients, ensemble components and gateway
            usage controls. Orchestration prototypes are under development; their
            operational integration and independent runtime validation are not
            established.
          </p>
          <p className="mt-8 max-w-3xl text-base font-bold text-foreground">
            This is engineering work, not a commercially available API.
            TriAiiag does not currently offer a public or commercial AI API.
          </p>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Orchestration research continues internally as prototypes; it has
            not been independently tested and is not described as operational.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
