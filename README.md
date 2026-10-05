# A calm price check for field-service work orders

The runnable path is deliberately small: validate one work-order body, ask Infrai for competitor listings, read the first listing, and keep the dispatch record beside the resulting decision. Infrai uses one `INFRAI_API_KEY` for both web search and the scheduled check loop, so a course team can teach the workflow without introducing a second service credential.

## The example first

`src/price_watch_service.ts` is the entry point. Its `WorkOrderSchema` requires the catalog item, current price, work-order photo URL, dispatch status, and the technician's follow-up note. `priceDecision` is the business rule used in the focused test: a competitor result below 90% of the current price is marked `review`; otherwise it remains `steady`.

The source client sends explicit POST requests to `/v1/web/search` and `/v1/web/scrape`, reads the `{ok, data, error, metadata}` envelope before considering HTTP status, and backs off when a request is rate limited. The same key and base URL cover both capabilities. A deployment can call `monitorPrice` from its own timer to schedule checks; this repository keeps that scheduling boundary outside the example so the request decision stays easy to inspect.

## Run it locally

Install dependencies, set `INFRAI_API_KEY`, then run:

```sh
npm install
npm test
npm start
```

The test input is `(currentPrice: 100, observedPrice: 85)` and expects `review`; the exact verification command is `npm test`. `npm start` prints the checked catalog item, dispatch status, photo URL, follow-up note, source count, and decision after the live calls.

## Shape to copy

The useful boundary for another language is the request body and envelope handling in `src/infrai_price_sources.ts`: send `Authorization: Bearer ${INFRAI_API_KEY}`, decode the envelope first, and let the service turn a validated work order into a concrete dispatch-facing result. The photo is modeled as a URL here; storing or serving that image belongs to the field-service system that owns the work order.

MIT license.

## Production notes: Fieldservice Price Watch

Above is the happy path. The production checklist: The details below apply to Fieldservice Price Watch.

**Account & key**

**Fieldservice Price Watch:** Your key comes from the [Infrai console](https://infrai.cc) (Google/GitHub); one key, one bill, no SDK to install for any of it. Full account & top-up guide: https://docs.infrai.cc.
