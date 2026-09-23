import { priceDecision } from "./price_watch_service";

if (priceDecision(100, 85) !== "review") throw new Error("a material drop should request review");
if (priceDecision(100, 95) !== "steady") throw new Error("a small change should stay steady");
console.log("price decision test passed");
