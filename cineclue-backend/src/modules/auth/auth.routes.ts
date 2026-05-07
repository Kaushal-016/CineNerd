import Elysia from "elysia";
import { authMiddleware } from "../../middleware/auth.middleware";
import { authModel } from "./auth.model";
import { authService } from "./auth.service";
import { rateLimit } from "elysia-rate-limit";


const COOKIE_OPTIONS = {
  httpOnly: true,
  maxAge: 7 * 86400,
  path: "/",
} as const;

export const authRoute = new Elysia({ prefix: "/auth" })
  .use(authMiddleware)
  .use(rateLimit({
    scoping: 'scoped',
    duration: 60_000,
    max: 10,
    errorResponse: "Too many requests"
  }))
  .get("/me", async ({ user, set }) => {
    if (!user) {
      set.status = 401;
      return { message: "Not authenticated" as const };
    }
    try {
      const result = await authService.getMe(user.userId);
      return result;
    } catch {
      set.status = 401;
      return { message: "Not authenticated" as const };
    }
  }, {
    response: {
      200: authModel.MeResponseSchema,
      401: authModel.MeFailedResponseSchema,
    }
  })
  .use(rateLimit({
    scoping: 'scoped',
    duration: 60_000,
    max: 10,
    errorResponse: "Too many requests"
  }))
  .post("/guest", async ({ jwt, cookie }) => {
    const result = await authService.createGuest();
    const token = await jwt.sign({ userId: result.userId, isGuest: true, isAdmin: false });
    cookie.auth.set({ value: token, ...COOKIE_OPTIONS });
    return { userId: result.userId, username: result.username, isAdmin: result.isAdmin, isGuest: result.isGuest };
  },{
    response:{
      200: authModel.guestResponseSchema
    }
  })
  .use(rateLimit({
    scoping: 'scoped',
    duration: 60_000,
    max: 10,
    errorResponse: "Too many requests"
  }))
  .get("/google", ({ redirect }) => {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
    });
    return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  })
  .use(rateLimit({
    scoping: 'scoped',
    duration: 60_000,
    max: 10,
    errorResponse: "Too many requests"
  }))
  .get("/google/callback", async ({ query, jwt, cookie, set }) => {
    const code = query.code;
    if (!code) {
      set.status = 400;
      return { error: "Missing authorization code" };
    }

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();

    if (!tokens.access_token) {
      set.status = 401;
      return { error: "Failed to authenticate with Google" };
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const googleUser = await userRes.json();

    const result = await authService.googleAuth(
      googleUser.id,
      googleUser.email,
      googleUser.name,
    );

    const token = await jwt.sign({ userId: result.userId, isGuest: false, isAdmin: result.isAdmin });
    cookie.auth.set({ value: token, ...COOKIE_OPTIONS });

    return new Response(null, {
      status: 302,
      headers: { Location: "https://cinenerd.online" },
    });
  })
  .post(
    "/register",
    async ({ body, user, jwt, cookie, set }) => {
      try {
        const guestUserId = user?.isGuest ? user.userId : undefined;
        const result = await authService.register(body.username, body.email, body.password, guestUserId);
        const token = await jwt.sign({ userId: result.userId, isGuest: false, isAdmin: result.isAdmin });
        cookie.auth.set({ value: token, ...COOKIE_OPTIONS });
        return {
          username: result.username,
          userId: result.userId,
          isAdmin: result.isAdmin,
          isGuest: result.isGuest,
          message: "Registration Successful" as const 
        };
      } catch (e: any) {
        set.status = 400;
        return { message: "Username already taken" as const };
      }
    },
    {
      body: authModel.RegisterBodySchema,
      response: {
        200: authModel.RegisterBodySchemaResponse,
        400: authModel.RegisterBodySchemaFailedResponse,
      },
    }
  )
  .use(rateLimit({
    scoping: 'scoped',
    duration: 60_000,
    max: 10,
    errorResponse: "Too many requests"
  }))
  .post(
    "/login",
    async ({ body, jwt, cookie, set }) => {
      try {
        const result = await authService.login(body.email, body.password);
        const token = await jwt.sign({ userId: result.userId, isGuest: false, isAdmin: result.isAdmin });
        cookie.auth.set({ value: token, ...COOKIE_OPTIONS });
        return { 
           username: result.username,
           userId: result.userId,
           isAdmin: result.isAdmin,
           isGuest: result.isGuest,
           message: "Logged in successfully" as const 
          };
      } catch (e: any) {
        set.status = 401;
        return { message: "Invalid Credentials" as const };
      }
    },
    {
      body: authModel.LoginBodySchema,
      response: {
        200: authModel.LoginBodyResponseSchema,
        401: authModel.LoginBodyFailedResponseSchema,
      },
    }
  );
