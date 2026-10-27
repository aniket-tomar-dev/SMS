import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { query } from "../db";
import { RoleType } from "../../../../packages/shared-types";

const JWT_SECRET =
  process.env.JWT_SECRET || "eduflow_super_secret_jwt_key_2026_dev";

export interface AuthUser {
  id: string;
  email: string;
  role: RoleType;
  schoolId: string;
  firstName: string;
  lastName: string;
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const signToken = (payload: object): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
};

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res
        .status(401)
        .json({ success: false, error: "Authorization token required" });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    const userRes = await query(
      `
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.school_id, u.is_active
      FROM users u
      WHERE u.id = $1 AND u.is_active = TRUE
    `,
      [decoded.id],
    );

    if (userRes.rows.length === 0) {
      res
        .status(401)
        .json({ success: false, error: "User not found or inactive" });
      return;
    }

    const userRow = userRes.rows[0];

    // Fetch user permissions
    const permRes = await query(
      `
      SELECT DISTINCT p.code
      FROM permissions p
      JOIN role_permissions rp ON p.id = rp.permission_id
      JOIN roles r ON rp.role_id = r.id
      WHERE r.name = $1
    `,
      [userRow.role],
    );

    req.user = {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role as RoleType,
      schoolId: userRow.school_id,
      firstName: userRow.first_name,
      lastName: userRow.last_name,
      permissions: permRes.rows.map((r) => r.code),
    };

    next();
  } catch (err) {
    res
      .status(401)
      .json({
        success: false,
        error: "Invalid or expired authentication token",
      });
  }
};

export const requireRole = (...allowedRoles: RoleType[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Access denied. Requires one of roles: ${allowedRoles.join(", ")}`,
      });
      return;
    }
    next();
  };
};

export const requirePermission = (permissionCode: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    // Admin has superuser access
    if (
      req.user.role === "ADMIN" ||
      req.user.permissions.includes(permissionCode)
    ) {
      next();
      return;
    }
    res.status(403).json({
      success: false,
      error: `Missing required permission: ${permissionCode}`,
    });
  };
};
