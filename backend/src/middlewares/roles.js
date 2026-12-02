// documentation: docs/backend/middlewares.md
// Autorización por rol. Va después de SupabaseJWT.
import { resolveUserRole } from "../services/auth.service.js";

export function requireRole(...allowed) {
  return async (req, res, next) => {
    const role = await resolveUserRole(req.auth, req.user, { trustMetadata: false });
    if (!allowed.includes(role)) {
      return res.status(403).json({
        error: `Forbidden: role ${allowed.map((r) => `'${r}'`).join(" or ")} required`,
      });
    }
    req.userRole = role;
    next();
  };
}

export const requireAdminRole = requireRole("admin");
