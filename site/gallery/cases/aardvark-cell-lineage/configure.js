import { configureHierarchyProfiles } from "../_shared/configureHierarchyProfiles.js";
export async function configure(context, compose = true) {
 const r = await fetch(new URL("./definition.json", import.meta.url));
 if (!r.ok) throw new Error("VA case definition unavailable");
 return configureHierarchyProfiles(context, await r.json(), compose);
}
