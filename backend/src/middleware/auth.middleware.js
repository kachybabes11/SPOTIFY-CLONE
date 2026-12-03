import { clerkClient, getAuth } from "@clerk/express";

export const isAdminEmail = (email) => {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  return Boolean(configuredEmail && email) &&
    configuredEmail.toLowerCase() === email.trim().toLowerCase();
};

export const protectRoute = (req, res, next) => {
  try {
    const auth = getAuth(req);
    const userId = auth.userId;

    if (!userId) {
      console.warn("Authentication failed:", {
        method: req.method,
        path: req.originalUrl,
        isAuthenticated: auth.isAuthenticated,
        hasAuthorizationHeader: Boolean(req.headers.authorization),
      });

      return res.status(401).json({
        message: "Unauthorized. A valid Clerk session is required.",
      });
    }

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const requireAdmin = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const currentUser = await clerkClient.users.getUser(userId);
    const userEmail = currentUser.primaryEmailAddress?.emailAddress;

    const isAdmin = isAdminEmail(userEmail);

    if (!isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  } catch (error) {
    console.error("Admin authorization error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
