import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-key"
);

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export async function verifyTokenEdge(
  token: string
): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as JWTPayload;
  } catch (error) {
    console.error("[JWT Edge] Verification failed:", error);
    return null;
  }
}
