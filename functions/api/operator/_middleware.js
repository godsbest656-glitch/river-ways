import { authenticateCloudflareAccess } from "../../lib/cloudflare-access.js";

export async function onRequest(context) {
  const authentication = await authenticateCloudflareAccess(context.request, context.env);
  if (!authentication.ok) return authentication.response;

  context.data.operator = authentication.identity;
  return context.next();
}
