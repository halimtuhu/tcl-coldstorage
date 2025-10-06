# 🧩 MODULE 4 — AUTO PLANNING DENGAN SCALEABLE LOCATION

### 🎯 Goal

Membuat sistem lokasi yang bisa tumbuh dinamis untuk setiap gudang:

- Setiap **warehouse** punya sekumpulan **location slot**.
- Lokasi bisa ditambah lewat admin.
- Auto-planning akan memilih **lokasi kosong terawal (FIFO)** untuk produk tanpa lokasi.

---

## 📁 Files Involved

```
src/
├── domain/entities/location.entity.ts
├── repositories/location.repository.ts
├── services/location.service.ts
├── usecases/autoPlanning.usecase.ts
├── services/autoPlanning.service.ts
├── actions/location.actions.ts
├── actions/autoPlanning.actions.ts
├── app/(dashboard)/admin/locations/
│   ├── page.tsx
│   └── new/page.tsx
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Schema

Tambahkan model lokasi di `prisma/schema.prisma`:

```prisma
model Location {
  id          Int       @id @default(autoincrement())
  code        String
  warehouseId Int
  isOccupied  Boolean   @default(false)
  productId   Int?
  createdAt   DateTime  @default(now())
  warehouse   Warehouse @relation(fields: [warehouseId], references: [id])
  product     Product?  @relation(fields: [productId], references: [id])
}

model Product {
  id           Int       @id @default(autoincrement())
  warehouseId  Int
  name         String
  quantity     Int
  locationId   Int?
  expiredDate  DateTime
  createdAt    DateTime  @default(now())
  warehouse    Warehouse @relation(fields: [warehouseId], references: [id])
  location     Location? @relation(fields: [locationId], references: [id])
}
```

Lalu jalankan:

```bash
npx prisma migrate dev --name add_location
```

---

### 2️⃣ Domain Entity

File: `src/domain/entities/location.entity.ts`

```ts
export interface Location {
  id?: number;
  code: string;
  warehouseId: number;
  isOccupied?: boolean;
  productId?: number | null;
  createdAt?: Date;
}
```

---

### 3️⃣ Repository

File: `src/repositories/location.repository.ts`

```ts
import { prisma } from "@/lib/prisma";
import { Location } from "@/domain/entities/location.entity";

export const locationRepository = {
  findAvailable: (warehouseId: number) =>
    prisma.location.findMany({
      where: { warehouseId, isOccupied: false },
      orderBy: { id: "asc" },
    }),

  markOccupied: (locationId: number, productId: number) =>
    prisma.location.update({
      where: { id: locationId },
      data: { isOccupied: true, productId },
    }),

  markEmpty: (locationId: number) =>
    prisma.location.update({
      where: { id: locationId },
      data: { isOccupied: false, productId: null },
    }),

  create: (data: Location) => prisma.location.create({ data }),
  findAllByWarehouse: (warehouseId: number) =>
    prisma.location.findMany({
      where: { warehouseId },
      orderBy: { code: "asc" },
    }),
};
```

---

### 4️⃣ Service: Location

File: `src/services/location.service.ts`

```ts
import { locationRepository } from "@/repositories/location.repository";
import { Location } from "@/domain/entities/location.entity";

export const locationService = {
  async list(warehouseId: number) {
    return locationRepository.findAllByWarehouse(warehouseId);
  },

  async create(input: Location) {
    if (!input.code) throw new Error("Location code is required");
    return locationRepository.create({
      code: input.code.toUpperCase(),
      warehouseId: input.warehouseId,
    });
  },
};
```

---

### 5️⃣ Usecase: Auto-Planning Logic

File: `src/usecases/autoPlanning.usecase.ts`

```ts
/**
 * Pilih lokasi kosong pertama (FIFO) dari daftar lokasi tersedia.
 */
export function chooseFirstAvailableLocation(
  locations: { id: number; code: string }[]
) {
  if (locations.length === 0) return null;
  // FIFO: ambil yang paling awal berdasar ID atau urutan code
  return locations[0];
}
```

---

### 6️⃣ Service: Auto-Planning

File: `src/services/autoPlanning.service.ts`

```ts
import { prisma } from "@/lib/prisma";
import { locationRepository } from "@/repositories/location.repository";
import { chooseFirstAvailableLocation } from "@/usecases/autoPlanning.usecase";

export const autoPlanningService = {
  async run(warehouseId: number) {
    const unplanned = await prisma.product.findMany({
      where: { warehouseId, locationId: null },
    });
    if (unplanned.length === 0)
      return { message: "No unplanned products found" };

    for (const product of unplanned) {
      const available = await locationRepository.findAvailable(warehouseId);
      const next = chooseFirstAvailableLocation(available);
      if (!next) break;

      await prisma.$transaction([
        prisma.product.update({
          where: { id: product.id },
          data: { locationId: next.id },
        }),
        locationRepository.markOccupied(next.id, product.id),
      ]);
    }

    return { success: true, updated: unplanned.length };
  },
};
```

---

### 7️⃣ Server Action

File: `src/actions/location.actions.ts`

```ts
"use server";

import { locationService } from "@/services/location.service";

export async function createLocationAction(formData: FormData) {
  const code = formData.get("code") as string;
  const warehouseId = Number(formData.get("warehouseId"));

  try {
    const data = await locationService.create({ code, warehouseId });
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

File: `src/actions/autoPlanning.actions.ts`

```ts
"use server";

import { autoPlanningService } from "@/services/autoPlanning.service";

export async function runAutoPlanningAction(warehouseId: number) {
  try {
    const res = await autoPlanningService.run(warehouseId);
    return { success: true, data: res };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 8️⃣ Admin UI — Location Management

File: `src/app/(dashboard)/admin/locations/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { createLocationAction } from "@/actions/location.actions";

export default function LocationPage() {
  const [message, setMessage] = useState("");
  const [warehouseId, setWarehouseId] = useState(1);

  async function handleSubmit(e: any) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.set("warehouseId", warehouseId.toString());
    const res = await createLocationAction(formData);
    setMessage(res.success ? "Location added!" : res.message);
    e.target.reset();
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Add Location</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="code"
          placeholder="Location code (e.g. A3)"
          className="border p-2 w-full"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save
        </button>
      </form>
      {message && <p className="mt-2 text-blue-600">{message}</p>}
    </div>
  );
}
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                           | Status |
| --- | -------------------------------------------------- | ------ |
| 1   | Admin dapat menambahkan lokasi baru ke warehouse   | ☐      |
| 2   | Auto-planning memilih lokasi kosong terawal (FIFO) | ☐      |
| 3   | Setiap lokasi unik per warehouse                   | ☐      |
| 4   | Setelah lokasi terisi, isOccupied = true           | ☐      |
| 5   | Struktur modular & scalable untuk ribuan slot      | ☐      |
