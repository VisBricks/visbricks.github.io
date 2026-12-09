import { configureTrafficDashboard } from "../_shared/configureTrafficDashboard.js";
export async function configure(context, compose = true) {
 const r = await fetch(new URL("./definition.json", import.meta.url));
 if (!r.ok) throw new Error("Traffic dashboard definition unavailable");
 return configureTrafficDashboard(context, await r.json(), compose);
}
