import { createEvidenceItem } from "./evidence.js";
import { hasWorkspacePermission } from "./workspace.js";

/**
 * Server boundary helper.
 *
 * The caller must resolve workspace and membership from authenticated,
 * tenant-scoped storage queries. This function deliberately ignores any
 * workspaceId supplied in the request body and derives it from the resolved
 * workspace object.
 */
export function registerEvidenceForWorkspace({
  input,
  workspace,
  membership,
  userId,
  receivedAt
}) {
  if (!workspace || typeof workspace.id !== "string" || !workspace.id) {
    throw new TypeError("A server-resolved workspace is required.");
  }
  if (!hasWorkspacePermission({
    workspace,
    membership,
    userId,
    permission: "workspace:write"
  })) {
    const error = new Error("You do not have permission to add evidence to this workspace.");
    error.code = "WORKSPACE_FORBIDDEN";
    throw error;
  }
  if (typeof receivedAt !== "string" || Number.isNaN(Date.parse(receivedAt))) {
    throw new TypeError("receivedAt must be supplied by the server as a valid timestamp.");
  }

  const { workspaceId: _untrustedWorkspaceId, receivedAt: _untrustedReceivedAt, ...request } = input ?? {};
  return createEvidenceItem({
    ...request,
    workspaceId: workspace.id,
    receivedAt
  });
}
