# 🧩 MODULE 9 — DATABASE SEEDER & MEKANISME INISIALISASI

### 🎯 Goal

Menyiapkan **data awal** untuk:

- User (Admin, Manager, Viewer).
- Warehouse & Location.
- (Opsional) Product sample untuk testing cepat.
  Semua disiapkan agar reviewer bisa langsung login dan demo tanpa setup manual.

---

## 📁 Files Involved

```
prisma/
├── schema.prisma
└── seed.ts

src/
├── lib/prisma.ts
└── (no other code changes required)
```

---

## ⚙️ Step-by-Step Seeder Implementation

### 1️⃣ Pastikan `schema.prisma` Ada Field `seed`

Tambahkan block generator di bawah:

```prisma
generator client {
  provider = "prisma-client-js"
}

generator seed {
  provider = "ts-node"
}
```

_(opsional, tergantung prisma versi — kalau error, abaikan generator ini dan lanjut langsung pakai command)_

---

### 2️⃣ File: `prisma/seed.ts`

```ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // --- 1️⃣ USERS ---
  const password = await bcrypt.hash("123456", 10);
  const users = [
    { email: "admin@wms.local", password, role: "ADMIN" },
    { email: "manager@wms.local", password, role: "MANAGER" },
    { email: "viewer@wms.local", password, role: "VIEWER" },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u,
    });
  }
  console.log("✅ Users seeded.");

  // --- 2️⃣ WAREHOUSE ---
  const warehouse = await prisma.warehouse.upsert({
    where: { name: "Main Warehouse" },
    update: {},
    create: { name: "Main Warehouse" },
  });
  console.log("✅ Warehouse seeded.");

  // --- 3️⃣ LOCATIONS ---
  const locationCodes = ["A1", "A2", "B1", "B2", "C1", "C2"];
  for (const code of locationCodes) {
    await prisma.location.upsert({
      where: { code },
      update: {},
      create: { code, warehouseId: warehouse.id },
    });
  }
  console.log("✅ Locations seeded.");

  // --- 4️⃣ SAMPLE PRODUCTS (optional) ---
  const today = new Date();
  const future = new Date(today);
  future.setMonth(future.getMonth() + 6);

  const sampleProducts = [
    {
      warehouseId: warehouse.id,
      name: "Frozen Shrimp",
      quantity: 100,
      expiredDate: future,
      status: "RECEIVED",
    },
    {
      warehouseId: warehouse.id,
      name: "Frozen Chicken",
      quantity: 80,
      expiredDate: future,
      status: "RECEIVED",
    },
  ];

  for (const p of sampleProducts) {
    await prisma.product.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
  }

  console.log("✅ Sample products seeded.");

  console.log("🌱 Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

### 3️⃣ Tambahkan di `package.json`

Supaya bisa jalan otomatis:

```json
{
  "scripts": {
    "seed": "npx prisma db seed"
  },
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

---

### 4️⃣ Jalankan Seeder

```bash
npx prisma migrate dev --name init_all
npx prisma db seed
```

Output akan terlihat seperti:

```
🌱 Seeding database...
✅ Users seeded.
✅ Warehouse seeded.
✅ Locations seeded.
✅ Sample products seeded.
🌱 Seed completed successfully!
```

---

## 🧩 Mekanisme Inisialisasi Otomatis (Optional)

Supaya lebih elegan, tambahkan mekanisme **auto-seed** saat dev start (hanya environment dev):

File: `src/lib/prisma.ts`

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV === "development") {
  (async () => {
    const count = await prisma.user.count();
    if (count === 0) {
      console.log("⚙️ No users found. Running seed...");
      await import("../../prisma/seed");
    }
  })();
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

✅ Maka saat pertama kali `pnpm dev` dijalankan di lokal, database akan otomatis di-seed jika kosong.

---

## 📦 Sample Login Credential

| Role    | Email               | Password |
| ------- | ------------------- | -------- |
| Admin   | `admin@wms.local`   | `123456` |
| Manager | `manager@wms.local` | `123456` |
| Viewer  | `viewer@wms.local`  | `123456` |

---

## ✅ Acceptance Criteria

| #   | Kriteria                                           | Status |
| --- | -------------------------------------------------- | ------ |
| 1   | Seeder membuat user default (Admin/Manager/Viewer) | ☐      |
| 2   | Seeder membuat 1 warehouse + beberapa lokasi       | ☐      |
| 3   | Seeder membuat sample product (opsional)           | ☐      |
| 4   | Command `npx prisma db seed` berjalan sukses       | ☐      |
| 5   | Mekanisme auto-seed saat dev (optional)            | ☐      |

---

## ⚙️ Next Step

Setelah seeder ini, sistem kamu **sudah 100% runnable dari nol** 🚀
Langkah berikutnya:

- (Opsional) **Unit Test coverage** untuk `autoPlanning.usecase` dan `stock.service`.
- Tambahkan badge/test di README.
