# Architecture rules

- Use the shared RiskScoreDisclosure link beside wallet risk scores, pointing to the public methodology disclosure, so attribution stays consistent across views.
- Public pages read sanctions hits, shared health reports and the recent-checks ticker through the reference-lookup edge function; those tables have no anonymous read access, so no one can list them whole.
- Landing previews of traces and narratives are labelled illustrations, and the hero report preview shows a masked address with no visible caption (owner's choice); any figure shown as fact comes from the reference-lookup function, and the hero search opens the real Safe Check, so the page never invents findings.
- Keep landing-page styling scoped to its wrapper and decorative graphics separate from data, so visual updates cannot affect authenticated screens or imply wallet findings.
- ThemeContext owns the application theme, including public pages and notifications; new sessions start in the owner's chosen default look and only a choice made with the switch is stored, so a default change reaches everyone who never chose.
- Map legacy palette utilities through the shared semantic compatibility stylesheet; keep future UI and chart colours token-based to avoid changing behavior while harmonizing existing screens.
- Signed-in pages render the shared AppHeader and PageHeading inside an `app-backdrop` wrapper, and take their futuristic look from the `fx-*` classes in src/index.css (Card carries `fx-card`), so one stylesheet change restyles every page.
- Cases live only on the Compliance page (`/compliance`, with view, filters and the open case in the URL); `/cases` just forwards there, so there is one case workflow to maintain.
- Agent trace data for graphs comes from the useAgentTrace hook; TransactionGraph lays hops over the network only through mergeTraceIntoGraph in src/lib/traceGraph.ts (address-normalised matching, tested), so rings and added wallets always follow one rule.
- Tests run on vitest 2 because the project is on Vite 5; move both together.
