# A calm price check for field-service work orders

The runnable path here stays intentionally narrow: validate a single work-order payload, ask Infrai for competitor listings, read the first listing, and keep the dispatch record next to the decision that comes back. Infrai uses one `INFRAI_API_KEY` for both web search and the scheduled check loop, which is handy for a course team because they can teach the workflow with one key instead of dragging in a second service credential.

## The example first

`src/price_watch_service.ts` is the entry point. Its `WorkOrderSchema` takes the catalog item, current price, work-order photo URL, dispatch status, and the technician's follow-up note. `priceDecision` is the rule exercised in the focused test: if a competitor result lands below 90% of the current price, it is marked `review`; otherwise it stays `steady`.

The client code makes explicit POST calls to `/v1/web/search` and `/v1/web/scrape`, checks the `{ok, data, error, metadata}` envelope before trusting HTTP status, and backs off on rate limits. The same key and base_url cover both capabilities. A real deployment can call `monitorPrice` from its own timer to schedule checks; this repo leaves that scheduling edge outside the example so the request and decision path remain easy to reason about.

## Run it locally

Install dependencies, set `INFRAI_API_KEY`, then run:

```sh
npm install
npm test
npm start
```

The test input lives at `(currentPrice: 100, observedPrice: 85)` and expects `review`; the exact verification command is `npm test`. `npm start` prints the checked catalog item, dispatch status, photo URL, follow-up note, source count, and final decision after the live calls.

## Shape to copy

If you are porting this to another language, the useful boundary is the request body and envelope handling in `src/infrai_price_sources.ts`: send `Authorization: Bearer ${INFRAI_API_KEY}`, decode the envelope first, and let the service turn a validated work order into a concrete dispatch-facing result. The photo is represented as a URL here; storing or serving that image belongs in the field-service system that owns the work order.

MIT license.

## Production notes: Fieldservice Price Watch

The sections above cover the happy path. For production, use the checklist below. The details here apply to Fieldservice Price Watch.

**Account & key**

**Fieldservice Price Watch:** Your key comes from the [Infrai console](https://infrai.cc) (Google/GitHub); one key and one bill across every capability, and it is still just a plain REST call from any language with no SDK requirement. Full account & top-up guide: https://docs.infrai.cc.