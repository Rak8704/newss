import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import { connection } from "next/server";
const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
];

export async function getAdminUser() {
    await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const session = await verifyAuthToken(token);

  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) return null;
  if (!ADMIN_ROLES.includes(user.role)) return null;

  return user;
}