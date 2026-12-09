import { configureShowcase } from "../_shared/configureCase.js";
export async function configure(context, compose = true) {
  const response = await fetch(new URL("./definition.json", import.meta.url));
  if (!response.ok) throw new Error("Gallery definition unavailable");
  return configureShowcase(context, await response.json(), compose);
}
