import { prisma } from "../../db";

export abstract class authService {
  static async createGuest() {
    const username = `guest_${Math.random().toString(36).slice(2, 6)}`;
    const user = await prisma.user.create({
      data: {
        username,
        isGuest: true,
      },
    });
    return {
      userId: user.id,
      username: user.username,
      isGuest: user.isGuest,
      isAdmin: user.isAdmin
    };
  }

  static async register(username: string, email: string, password: string, guestUserId?: string) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      throw new Error(
        existing.email === email ? "Email already in use" : "Username already taken"
      );
    }
    const passwordHash = await Bun.password.hash(password);

    if (guestUserId) {
      const user = await prisma.user.update({
        where: { id: guestUserId },
        data: { username, email, passwordHash, isGuest: false },
      });
      return { userId: user.id, username: user.username, isAdmin: user.isAdmin, isGuest: user.isGuest };
    }

    const user = await prisma.user.create({
      data: { username, email, passwordHash, isGuest: false },
    });
    return { userId: user.id, username: user.username, isAdmin: user.isAdmin, isGuest: user.isGuest };
  }

  static async getMe(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error("User not found");
    }
    return { userId: user.id, username: user.username, isAdmin: user.isAdmin, isGuest: user.isGuest };
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new Error("Invalid credentials");
    }
    const valid = await Bun.password.verify(password, user.passwordHash);
    if (!valid) {
      throw new Error("Invalid credentials");
    }
    return { userId: user.id, username: user.username, isAdmin: user.isAdmin, isGuest: user.isGuest };
  }

  static async googleAuth(googleId: string, email: string, name: string){
    // Returning user — already signed in with Google before
    const existing = await prisma.user.findUnique({ where: { googleId } });
    if (existing) {
      return { userId: existing.id, username: existing.username, isAdmin: existing.isAdmin, isGuest: false };
    }

    // New user — create account
    const username = `${name.replace(/\s+/g, '_').toLowerCase()}_${Math.random().toString(36).slice(2, 5)}`;
    const user = await prisma.user.create({
      data: {
        username,
        email,
        googleId,
        isGuest: false,
      }
    });
    return { userId: user.id, username: user.username, isAdmin: user.isAdmin, isGuest: user.isGuest };
  }
}
