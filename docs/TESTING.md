# Verification and deployment

Run npm test in the repository root with Node 20 or later. Eight independent native suites cover the leap-year date domain, exact station identity, all 1,830 contiguous inclusive date windows in both daily and monthly grouping (3,660 model evaluations), missing-vs-zero, known full-window/month receipts, count conservation, invalid catalogue and range rejection, 60,001 nonnegative integer formatting values and canonical/CSP/version references. The comparison oracle loops independently over the original arrays, explicitly constructs aligned paired lists and computes summaries with its own iterative counters. Month partition lengths are determined independently from the January boundary rather than reusing the runtime's map grouping. This is a synthetic arithmetic verification, not scientific validation against measured rainfall.

The native tests use no install and no external data. Syntax checking uses node --check on the application, model and both test files. Content-version queries derive from the first twelve SHA-256 hex digits of each leaf file, then app, then HTML. Static tests check exact canonical URL strings and all relevant leaf links, and the custom 404 style. These are cache identifiers, not digital signatures. When editing runtime, recalculate the model and catalogue hashes referenced by app before app's own hash in index; similarly recompute the SVG and CSS links including the 404 stylesheet.

The browser test requires an already available Chrome-family executable and pinned Playwright 1.62.1 in the approved environment. Set CHROMIUM_PATH to that existing executable. Do not invoke browser installation. The project is static; the fixture opens an ephemeral local HTTP server, serves only known filenames under the project prefix, and rejects unknown paths with the bundled 404. No network outside the fixture is needed at runtime.

The eight native browser journeys verify the full range receipt and 53 paired dates; exact text totals; all 60 initial rows and positive, zero and missing graph mark counts; keyboard selection of monthly grouping retained as pending until Apply; actual touch activation on narrow widths; exact monthly rows and four bars; Jan 11 absent paired count with two null crosses and hidden stale data; Jan 1 measured zero with circles; leap February totals and paired difference; inverted range suppression and error; reset, no document overflow, reduced motion preference, no outside runtime requests and no uncaught errors. A separate invalid catalogue route checks Retry and actual HTTP fixture 404. Browser test code is not evidence of a completed browser run until the hosted gate or a permitted existing local browser succeeds.

The Pages workflow pins checkout, setup-node, upload-pages-artifact and deploy-pages to full action SHA. It gates deployment on native model and actual browser verification using the hosted existing Chrome, a test-only pinned dependency installed without lifecycle scripts, and an isolated site-only artifact. The deployment job alone gets Pages and identity-token permissions. CodeQL separately scans JavaScript/TypeScript and Actions using full pins. There is no release or registry step.

Local comprehensive direct route verification covers bytes at the fixture, not deployed public route availability. A wide public byte audit/custom 404 is not attempted under the prior access boundary. The hosted workflow and live interactive checks may be recorded separately after independently observed results.


## Initial hosted evidence

The first complete snapshot was 30115e9bc15bd1dfd26499528aacf273d00ecb5e (28 exact source files). Hosted [Pages run 52408125718](https://github.com/brajesh31-dev/rain-ledger-observatory/actions/runs/52408125718) passed the native model and actual browser gates and deployment. The separate [CodeQL run 52408125715](https://github.com/brajesh31-dev/rain-ledger-observatory/actions/runs/52408125715) passed. Four actual alert lists had zero open alerts when independently inspected. The only branch was main, with zero open pull requests and issues, website/About, 16 topics, Discussions and branch cleanup verified.

The public preview was independently opened and interacted with: its fictional labels and fixed-data distinction remained visible.

| Applied window | Independent receipts | Aligned receipt |
| --- | --- | --- |
| January 1–February 29, daily | 87.6 / 75.3 mm; 56 measured, 4 missing and 29 zero each | 53/60 paired; 87.0 / 72.9 mm; −14.1 mm |
| January 11 alone | N/A / N/A, 0 measured and 1 missing each | 0/1 paired, N/A difference |
| January 1 alone | 0.0 / 0.0 mm, valid zero readings | 1/1 paired, 0.0 mm difference |
| February, monthly | 38.4 mm (27/29) / 30.4 mm (28/29 measured) | 26/29 paired; 37.8 / 30.0 mm; −7.8 mm |
| Reset period | Original 60-day daily receipt restored | Original 53-day aligned receipt restored |

These are software observations from the fictional notebook, separate from the exhaustive local arithmetic oracle. The initial local exact HTTP verification covered ten static files, root alias, local 404 and five unique content-version references; the actual hosted fixture covered its own HTTP error path. The separate broad public exact-byte audit and deployed custom-404 check remain explicitly deferred due to the environment's access boundary. No public byte-audit success is asserted. The documentation-only follow-up triggers new hosted checks whose results must be independently verified; these initial run results describe only the cited source snapshot. No runtime, artwork, tests or workflow changes were required for this record. No observational data, scientific accuracy, distribution license, package or release claim is made.
