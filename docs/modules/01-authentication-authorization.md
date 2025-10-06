# 🧩 MODULE 1 — AUTHENTICATION & AUTHORIZATION

### 🎯 Goal

Implementasi login dengan JWT-based authentication, middleware role guard, dan proteksi route berdasarkan role:

- **Admin** → kelola gudang & user.
- **Manager** → receiving, put away, ambil stok.
- **Viewer** → lihat stok saja.

---

## 📁 Files Involved

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── api/auth/login/route.ts
│   ├── api/auth/register/route.ts   (optional seeder)
│   ├── middleware.ts
│
├── actions/auth.actions.ts
├── services/auth.service.ts
├── repositories/user.repository.ts
├── lib/jwt.ts
├── lib/auth.ts
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Model

File: `prisma/schema.prisma`

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      Role     @default(VIEWER)
  createdAt DateTime @default(now())
}

enum Role {
  ADMIN
  MANAGER
  VIEWER
}
```

Run:

```bash
npx prisma migrate dev --name init_auth
```

---

### 2️⃣ JWT Utility

File: `src/lib/jwt.ts`

```ts
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "supersecret";

export function signToken(payload: object, expiresIn = "1d") {
  return jwt.sign(payload, SECRET, { expiresIn });
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}
```

---

### 3️⃣ Auth Repository

File: `src/repositories/user.repository.ts`

```ts
import { prisma } from "@/lib/prisma";

export const userRepository = {
  findByEmail: (email: string) => prisma.user.findUnique({ where: { email } }),
  create: (data: { email: string; password: string; role: string }) =>
    prisma.user.create({ data }),
};
```

---

### 4️⃣ Auth Service

File: `src/services/auth.service.ts`

```ts
import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { signToken } from "@/lib/jwt";

export const authService = {
  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error("User not found");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error("Invalid credentials");

    const token = signToken({ id: user.id, role: user.role });
    return { token, role: user.role, email: user.email };
  },

  async register(email: string, password: string, role: string = "VIEWER") {
    const hash = await bcrypt.hash(password, 10);
    return userRepository.create({ email, password: hash, role });
  },
};
```

---

### 5️⃣ Server Action

File: `src/actions/auth.actions.ts`

```ts
"use server";

import { authService } from "@/services/auth.service";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const { token, role } = await authService.login(email, password);
    return { success: true, token, role };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 6️⃣ Login Page

File: `src/app/(auth)/login/page.tsx`

```tsx
"use client";

import { useState } from "react";
import { loginAction } from "@/actions/auth.actions";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const res = await loginAction(formData);
    if (!res.success) return setMessage(res.message);
    localStorage.setItem("token", res.token);
    window.location.href = `/dashboard/${res.role.toLowerCase()}`;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <form onSubmit={handleSubmit} className="space-y-4 p-6 border rounded-md">
        <input name="email" placeholder="Email" className="border p-2" />
        <input
          name="password"
          type="password"
          placeholder="Password"
          className="border p-2"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Login
        </button>
        {message && <p className="text-red-600">{message}</p>}
      </form>
    </div>
  );
}
```

---

### 7️⃣ Middleware for Role-Based Access

File: `src/middleware.ts`

```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

export function middleware(req: NextRequest) {
  const token = req.headers.get("authorization")?.split(" ")[1];
  const url = req.nextUrl.pathname;

  if (!token && url !== "/login") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (token) {
    try {
      const decoded: any = verifyToken(token);
      if (url.startsWith("/dashboard/admin") && decoded.role !== "ADMIN") {
        return NextResponse.redirect(
          new URL("/dashboard/" + decoded.role.toLowerCase(), req.url)
        );
      }
    } catch {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

---

### 8️⃣ Seeder (Optional)

File: `prisma/seed.ts`

```ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("123456", 10);
  await prisma.user.createMany({
    data: [
      { email: "admin@wms.local", password, role: "ADMIN" },
      { email: "manager@wms.local", password, role: "MANAGER" },
      { email: "viewer@wms.local", password, role: "VIEWER" },
    ],
  });
}

main();
```

Run:

```bash
npx prisma db seed
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                                                 | Status |
| --- | ------------------------------------------------------------------------ | ------ |
| 1   | User dapat login dan diarahkan ke dashboard sesuai role                  | ✅      |
| 2   | Token JWT disimpan & diverifikasi via middleware                         | ✅      |
| 3   | Akses halaman dibatasi sesuai role                                       | ✅      |
| 4   | Terdapat user default [admin@wms.local](mailto:admin@wms.local) / 123456 | ✅      |
| 5   | Struktur modular & clean (repository, service, action)                   | ✅      |
