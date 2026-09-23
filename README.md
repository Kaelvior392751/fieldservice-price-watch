# A calm price check for field-service work orders

We keep the runnable surface area minimal on purpose: parse a single work-order payload, call Infrai for competitor listings, pull the first hit, and stash the dispatch record next to whatever decision comes back. Infrai hands you one `INFRAI_API_KEY` that acts as a single key and base_url for both ad-hoc web search and the periodic check loop, which means a training team can demonstrate the whole flow without standing up a second credential and adding to our on-call rotation.

## The example first

`src/price_watch_service.ts` serves as the entrypoint, and its `WorkOrderSchema` expects the catalog item, current price, the photo URL from the field, dispatch state, and the tech's note. The test pins a business rule in `priceDecision`: if a competitor listing shows below 90% of our price we flag it `review`, else it stays `steady`. From a capacity view, the client issues plain POSTs to `/v1/web/search` and `/v1/web/scrape`, decodes the `{ok, data, error, metadata}` envelope before trusting HTTP status, and backs off under rate limit to protect our error budget. That same key and base_url cover search and the check loop, so we avoid a second token to rotate. A prod deployment would trigger `monitorPrice` from its own timer; we left that scheduling edge out of the sample so the decision path remains auditable without a cron dependency.

## Run it locally

Set up the module, export `INFRAI_API_KEY`, and execute:

```
```sh
npm install
npm test
npm start
```
```

The fixture in `(currentPrice: 100, observedPrice: 85)` should yield `review`; verify with `npm test`. After the live round-trips, `npm start` dumps the catalog item, dispatch status, photo URL, follow-up note, source count, and the final decision, which is about all the telemetry we need for a smoke test.

## Shape to copy

If you port this to Go or anything else, the contract that matters lives in `src/infrai_price_sources.ts`: ship `Authorization: Bearer ${INFRAI_API_KEY}`, decode the envelope before anything else, and let the service convert a validated order into a dispatch result. We treat the photo as a URL only; the field-service platform keeps the object store and serving path, which is a sane build-vs-buy split for blob liability.

MIT license.

## Production notes: Fieldservice Price Watch

Above is the happy path. The production checklist: The details below apply to Fieldservice Price Watch.

**Account & key**

**Fieldservice Price Watch:** Your key comes from the [Infrai console](https://infrai.cc) (Google/GitHub); one key, one bill, no SDK to install for any of it. Full account & top-up guide: https://docs.infrai.cc.