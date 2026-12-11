import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Research in water-aware crop planning, multilayer farming and geospatial AI.",
};

export default function ResearchPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <span className="pill pill--research">Research</span>
          <h1 className="mt-5 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            Research programmes.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            Applied research in agriculture, environmental intelligence and
            geospatial AI, with its current development and validation status
            stated clearly.
          </p>

          <div className="mt-12 space-y-8">
            <article id="water-intelligence" className="rounded-xl border border-border bg-surface p-6 sm:p-8">
              <span className="pill pill--research">Research in progress</span>
              <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
                Water Intelligence &amp; Climate-Resilient Crop Planning
              </h2>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                TriAiiag is researching groundwater forecasting and water-aware
                agricultural decision support. Our objective is to combine
                seasonal water outlooks with local weather, soil conditions and
                crop water requirements to inform crop selection, planting
                decisions and irrigation planning.
              </p>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                The research explores how water-resource forecasts and
                uncertainty can support agricultural planning. Field-level
                recommendation accuracy and agronomic validation are not yet
                established.
              </p>
            </article>

            <article className="rounded-xl border border-border bg-surface p-6 sm:p-8">
              <span className="pill pill--research">Research</span>
              <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
                Multilayer farming intelligence
              </h2>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                A reference testbed for farming decisions under uncertain soil
                and water conditions. A provenance-aware knowledge base,
                process-based soil–water simulation primitives, synthetic
                scenarios with stated limits, and a decision engine for
                trade-offs under uncertainty — built as reference research.
                Field calibration and agronomic validation are explicitly not
                yet established; the simulator is a reference prototype, not a
                recommendation engine.
              </p>
              <p className="mt-5">
                <a
                  href="https://github.com/SKJNR/multilayer-farming-intelligence"
                  rel="noopener noreferrer"
                  target="_blank"
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Public repository — SKJNR/multilayer-farming-intelligence ↗
                </a>
              </p>
            </article>

            <article className="rounded-xl border border-border bg-surface p-6 sm:p-8">
              <span className="pill pill--research">Research</span>
              <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
                Geospatial aquaculture pond identification
              </h2>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                A reproducible, CI-backed geospatial pipeline for identifying
                aquaculture ponds from satellite imagery, developed for an
                international GeoAI challenge and documented with an explicit
                limitations register. Not a production service; commercial
                imagery licensing unresolved; v2 designs are documented but not
                implemented.
              </p>
              <p className="mt-5">
                <a
                  href="https://github.com/SKJNR/GeoAI-Aquaculture-Pond-Identification"
                  rel="noopener noreferrer"
                  target="_blank"
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Public repository — SKJNR/GeoAI-Aquaculture-Pond-Identification ↗
                </a>
              </p>
            </article>
          </div>

          <p className="mt-12 max-w-3xl border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
            Research outputs are pre-commercial. Licensing and validation limits
            are listed per programme; nothing on this page is offered as a
            product.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
