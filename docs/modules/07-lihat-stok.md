# 🧩 MODULE 7 — VIEWER DASHBOARD (READ-ONLY STOCK)

### 🎯 Goal

User dengan role **Viewer** dapat:

- Melihat daftar stok seluruh produk di gudangnya.
- Mengurutkan stok berdasarkan tanggal kedaluwarsa (FIFO).
- Tidak bisa mengubah data (read-only mode).

---

## 📁 Files Involved

```
src/
├── app/
│   └── (dashboard)/viewer/page.tsx
│
├── actions/viewer.actions.ts
├── services/viewer.service.ts
├── repositories/product.repository.ts (reuse)
└── middleware/role.middleware.ts (ensure Viewer only)
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Repository

Kita bisa reuse repository dari modul 6:

```ts
export const productRepository = {
  // Existing functions ...
  findAllStock: (warehouseId: number) =>
    prisma.product.findMany({
      where: { warehouseId },
      include: { location: true },
      orderBy: { expiredDate: "asc" },
    }),
};
```

---

### 2️⃣ Service

File: `src/services/viewer.service.ts`

```ts
import { productRepository } from "@/repositories/product.repository";

export const viewerService = {
  async list(warehouseId: number) {
    return productRepository.findAllStock(warehouseId);
  },
};
```

---

### 3️⃣ Server Action

File: `src/actions/viewer.actions.ts`

```ts
"use server";

import { viewerService } from "@/services/viewer.service";

export async function getViewerStockAction(warehouseId: number) {
  try {
    const data = await viewerService.list(warehouseId);
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 4️⃣ Middleware Role Check (optional refinement)

File: `src/middleware/role.middleware.ts`

```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

export function withRole(requiredRole: string) {
  return (handler: (req: NextRequest) => any) => {
    return async (req: NextRequest) => {
      const token = req.headers.get("authorization")?.split(" ")[1];
      if (!token) return NextResponse.redirect(new URL("/login", req.url));
      try {
        const decoded: any = verifyToken(token);
        if (decoded.role !== requiredRole) {
          return NextResponse.redirect(
            new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
          );
        }
        return handler(req);
      } catch {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    };
  };
}
```

---

### 5️⃣ Viewer UI — Read-Only Stock Table

File: `src/app/(dashboard)/viewer/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { getViewerStockAction } from "@/actions/viewer.actions";

export default function ViewerDashboard() {
  const [warehouseId, setWarehouseId] = useState(1);
  const [products, setProducts] = useState<any[]>([]);
  const [sort, setSort] = useState<"asc" | "desc">("asc");

  async function load() {
    const res = await getViewerStockAction(warehouseId);
    if (res.success) {
      const sorted = [...res.data].sort((a, b) => {
        return sort === "asc"
          ? new Date(a.expiredDate).getTime() -
              new Date(b.expiredDate).getTime()
          : new Date(b.expiredDate).getTime() -
              new Date(a.expiredDate).getTime();
      });
      setProducts(sorted);
    }
  }

  useEffect(() => {
    load();
  }, [warehouseId, sort]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Stock Overview (Read-Only)</h1>

      <div className="flex items-center gap-4 mb-4">
        <label>Sort by Expired Date:</label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "asc" | "desc")}
          className="border p-2"
        >
          <option value="asc">Oldest First</option>
          <option value="desc">Newest First</option>
        </select>
      </div>

      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Name</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">Expired</th>
            <th className="border p-2">Location</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const expired = new Date(p.expiredDate) < new Date();
            return (
              <tr key={p.id} className={expired ? "bg-red-100" : ""}>
                <td className="border p-2">{p.name}</td>
                <td className="border p-2">{p.quantity}</td>
                <td className="border p-2">
                  {new Date(p.expiredDate).toLocaleDateString()}
                </td>
                <td className="border p-2">{p.location?.code ?? "-"}</td>
                <td className="border p-2 text-center">
                  {expired ? "Expired" : p.status}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                                   | Status |
| --- | ---------------------------------------------------------- | ------ |
| 1   | Viewer dapat melihat daftar stok seluruh produk            | ☐      |
| 2   | Viewer tidak dapat melakukan edit, delete, atau take stock | ☐      |
| 3   | Stok diurutkan berdasarkan expiredDate (asc/desc)          | ☐      |
| 4   | Produk expired ditandai berbeda (warna merah)              | ☐      |
| 5   | Role guard memastikan hanya Viewer dapat akses             | ☐      |
| 6   | Arsitektur tetap modular (action → service → repository)   | ☐      |

---

## ⚙️ Next Steps (Final Polish)

Untuk menyelesaikan WMS dan siap demo/test:

1. **Tambahkan README.md**
   Berisi cara run, seed user, login sample, dan struktur proyek.
2. **Seeder Lengkap (admin/manager/viewer + lokasi)**
   Jalankan `npx prisma db seed`.
3. **Testing (Opsional)**

   - Unit test `autoPlanning.usecase.ts`
   - Integration test `stock.service.ts`

4. **Dockerfile (Optional)**
   Buat simple Dockerfile untuk build cepat:

   ```dockerfile
   FROM node:18
   WORKDIR /app
   COPY . .
   RUN npm install
   RUN npx prisma generate
   CMD ["npm", "run", "dev"]
   ```
