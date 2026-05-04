import jwt from "@elysiajs/jwt";
import Elysia from "elysia";

export const authMiddleware = new Elysia({ name: "auth-middleware" })
  .use(
    jwt({
      name: "jwt",
      secret: process.env.JWT_SECRET!,
    })
  )
  .derive({ as: "global" }, async ({ cookie, jwt }) => {
    const token = cookie.auth.value;

    if (!token || typeof token !== "string") {
      return { user: null };
    }

    const payload = await jwt.verify(token);

    if (!payload) {
      return { user: null };
    }

    return {
      user: {
        userId: payload.userId as string,
        isGuest: payload.isGuest as boolean,
        isAdmin: payload.isAdmin as boolean,
      },
    };
  });
