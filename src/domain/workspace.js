const ROLES = new Set(["owner", "admin", "member", "viewer"]);
const ROLE_PERMISSIONS = {
  owner: new Set(["workspace:read", "workspace:write", "members:manage", "diagnostic:run", "plan:edit", "approvals:decide"]),
  admin: new Set(["workspace:read", "workspace:write", "members:manage", "diagnostic:run", "plan:edit", "approvals:decide"]),
  member: new Set(["workspace:read", "workspace:write", "diagnostic:run", "plan:edit"]),
  viewer: new Set(["workspace:read"])
};

function requiredText(value, field, max = 160) {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${field} is required.`);
  if (value.trim().length > max) throw new RangeError(`${field} must be ${max} characters or fewer.`);
  return value.trim();
}

export function createWorkspace({ id, organisationId, name, createdAt }) {
  const workspaceId = requiredText(id, "Workspace id", 80);
  const orgId = requiredText(organisationId, "Organisation id", 80);
  const workspaceName = requiredText(name, "Workspace name");
  if (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt))) {
    throw new TypeError("createdAt must be a valid timestamp.");
  }
  return {
    id: workspaceId,
    organisationId: orgId,
    name: workspaceName,
    createdAt,
    status: "active"
  };
}

/**
 * Memberships are scoped to both organisation and workspace. A matching user
 * in a different tenant must never inherit access by user ID alone.
 */
export function hasWorkspacePermission({ workspace, membership, userId, permission }) {
  if (!workspace || !membership || typeof permission !== "string") return false;
  if (typeof userId !== "string" || !userId || membership.userId !== userId) return false;
  if (membership.workspaceId !== workspace.id) return false;
  if (membership.organisationId !== workspace.organisationId) return false;
  if (!membership.userId || !ROLES.has(membership.role)) return false;
  return ROLE_PERMISSIONS[membership.role].has(permission);
}

export function validateBusinessProfile(profile) {
  const errors = [];
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    return { valid: false, errors: ["Business profile must be an object."] };
  }
  if (typeof profile.businessName !== "string" || !profile.businessName.trim()) {
    errors.push("Business name is required.");
  } else if (profile.businessName.trim().length > 160) {
    errors.push("Business name must be 160 characters or fewer.");
  }
  if (profile.website !== undefined && profile.website !== null && profile.website !== "") {
    try {
      const url = new URL(profile.website);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname) errors.push("Website must be an HTTP or HTTPS URL.");
    } catch {
      errors.push("Website must be a valid HTTP or HTTPS URL.");
    }
  }
  for (const field of ["market", "offer", "audience"]) {
    if (profile[field] !== undefined && (typeof profile[field] !== "string" || profile[field].length > 1000)) {
      errors.push(`${field} must be text of 1,000 characters or fewer.`);
    }
  }
  for (const field of ["goals", "channels", "constraints"]) {
    if (profile[field] !== undefined && (!Array.isArray(profile[field]) || profile[field].some((item) => typeof item !== "string" || item.length > 240))) {
      errors.push(`${field} must be a list of text values (240 characters or fewer each).`);
    }
  }
  return { valid: errors.length === 0, errors };
}
