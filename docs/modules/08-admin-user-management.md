# 🧩 MODULE 8 — ADMIN USER MANAGEMENT

### 🎯 Goal

Admin dapat:

- Melihat daftar seluruh user sistem.
- Menambahkan user baru (email, password, role).
- Menghapus user (kecuali dirinya sendiri).
- Role tersedia: `ADMIN`, `MANAGER`, `VIEWER`.

---

## 📁 Files Involved

```
src/
├── app/
│   └── (dashboard)/admin/users/
│       ├── page.tsx          # list users
│       └── new/page.tsx      # add user
│
├── actions/user.actions.ts
├── services/user.service.ts
├── repositories/user.repository.ts
├── domain/entities/user.entity.ts
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database (Sudah Ada)

Model `User` sudah tersedia dari Modul 1:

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

Jika belum, jalankan migrasi:

```bash
npx prisma migrate dev --name add_user_management
```

---

### 2️⃣ Domain Entity

File: `src/domain/entities/user.entity.ts`

```ts
export interface User {
  id?: number;
  email: string;
  password: string;
  role: "ADMIN" | "MANAGER" | "VIEWER";
  createdAt?: Date;
}
```

---

### 3️⃣ Repository

File: `src/repositories/user.repository.ts`

```ts
import { prisma } from "@/lib/prisma";
import { User } from "@/domain/entities/user.entity";

export const userRepository = {
  findAll: () =>
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, email: true, role: true, createdAt: true },
    }),

  create: (data: User) => prisma.user.create({ data }),

  delete: (id: number) => prisma.user.delete({ where: { id } }),
};
```

---

### 4️⃣ Service

File: `src/services/user.service.ts`

```ts
import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { User } from "@/domain/entities/user.entity";

export const userService = {
  async list() {
    return userRepository.findAll();
  },

  async create(input: User) {
    if (!input.email || !input.password)
      throw new Error("Email & password required");

    const hashed = await bcrypt.hash(input.password, 10);
    return userRepository.create({
      email: input.email,
      password: hashed,
      role: input.role || "VIEWER",
    });
  },

  async remove(id: number, currentUserId?: number) {
    if (currentUserId && id === currentUserId)
      throw new Error("Cannot delete yourself");
    return userRepository.delete(id);
  },
};
```

---

### 5️⃣ Server Actions

File: `src/actions/user.actions.ts`

```ts
"use server";

import { userService } from "@/services/user.service";

export async function getUsersAction() {
  try {
    const data = await userService.list();
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function createUserAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as "ADMIN" | "MANAGER" | "VIEWER";

  try {
    const data = await userService.create({ email, password, role });
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function deleteUserAction(id: number) {
  try {
    await userService.remove(id);
    return { success: true };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 6️⃣ Admin UI — List Users

File: `src/app/(dashboard)/admin/users/page.tsx`

```tsx
"use client";

import { useEffect, useState } from "react";
import { getUsersAction, deleteUserAction } from "@/actions/user.actions";
import Link from "next/link";

export default function UserListPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await getUsersAction();
    if (res.success) setUsers(res.data);
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure?")) return;
    const res = await deleteUserAction(id);
    setMessage(res.success ? "User deleted!" : res.message);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-semibold">User Management</h1>
        <Link
          href="/admin/users/new"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add User
        </Link>
      </div>
      {message && <p className="text-blue-600 mb-2">{message}</p>}

      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Email</th>
            <th className="border p-2">Role</th>
            <th className="border p-2">Created</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="border p-2">{u.email}</td>
              <td className="border p-2">{u.role}</td>
              <td className="border p-2">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
              <td className="border p-2 text-center">
                <button
                  onClick={() => handleDelete(u.id)}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

### 7️⃣ Admin UI — Add User

File: `src/app/(dashboard)/admin/users/new/page.tsx`

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserAction } from "@/actions/user.actions";

export default function AddUserPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const res = await createUserAction(formData);
    if (res.success) router.push("/admin/users");
    else setMessage(res.message);
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Add User</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="email" placeholder="Email" className="border p-2 w-full" />
        <input
          name="password"
          placeholder="Password"
          type="password"
          className="border p-2 w-full"
        />
        <select name="role" className="border p-2 w-full">
          <option value="VIEWER">Viewer</option>
          <option value="MANAGER">Manager</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Save
        </button>
      </form>
      {message && <p className="text-red-600 mt-2">{message}</p>}
    </div>
  );
}
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                       | Status |
| --- | ---------------------------------------------- | ------ |
| 1   | Admin dapat melihat daftar seluruh user        | ☐      |
| 2   | Admin dapat menambah user dengan role tertentu | ☐      |
| 3   | Password terenkripsi (bcrypt)                  | ☐      |
| 4   | Admin dapat menghapus user lain                | ☐      |
| 5   | Tidak bisa menghapus dirinya sendiri           | ☐      |
| 6   | Struktur modular & scalable                    | ☐      |

---

## ⚙️ Optional Bonus

- **Role Guard Middleware:** pastikan hanya Admin yang bisa mengakses halaman `/admin/users`.
- **Search/Filter by Role** untuk daftar user.
- **Pagination** jika jumlah user besar.
- **Audit Log (optional)** — catat siapa menambahkan/menghapus user.
