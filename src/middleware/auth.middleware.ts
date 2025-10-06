import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role } from "@/domain/entities/user.entity";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role as Role,
  };
}
