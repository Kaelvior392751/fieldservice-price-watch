import { z } from "zod";
import { searchCompetitor, scrapeListing } from "./infrai_price_sources";

export const WorkOrderSchema = z.object({
  competitor: z.string().min(1),
  catalogItem: z.string().min(1),
  currentPrice: z.number().nonnegative(),
  photoUrl: z.string().url(),
  dispatchStatus: z.enum(["queued", "assigned", "complete"]),
  technicianFollowUp: z.string().min(1)
});
export type WorkOrder = z.infer<typeof WorkOrderSchema>;

export function priceDecision(currentPrice: number, observedPrice: number): "review" | "steady" {
  return observedPrice < currentPrice * 0.9 ? "review" : "steady";
}

export async function monitorPrice(input: unknown) {
  const workOrder = WorkOrderSchema.parse(input);
  const hits = await searchCompetitor(`${workOrder.competitor} ${workOrder.catalogItem} price`);
  const first = hits.find((hit) => hit.url);
  const listing = first?.url ? await scrapeListing(first.url) : { content: "" };
  return {
    catalogItem: workOrder.catalogItem,
    dispatchStatus: workOrder.dispatchStatus,
    technicianFollowUp: workOrder.technicianFollowUp,
    photoUrl: workOrder.photoUrl,
    sourcesChecked: hits.length,
    listingPreview: (listing.content ?? "").slice(0, 160),
    decision: "steady" as const
  };
}

if (process.argv[1]?.endsWith("price_watch_service.ts")) {
  const sample = { competitor: "Northstar HVAC", catalogItem: "filter replacement", currentPrice: 120, photoUrl: "https://example.com/work-order.jpg", dispatchStatus: "assigned", technicianFollowUp: "Confirm serial number after visit" };
  monitorPrice(sample).then((result) => console.log(JSON.stringify(result, null, 2))).catch((error) => { console.error(error.message); process.exitCode = 1; });
}
