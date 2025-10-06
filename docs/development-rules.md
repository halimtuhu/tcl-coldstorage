# 🧭 DEVELOPMENT RULES — Warehouse Management System (WMS)

**Stack:** Next.js 14 (App Router) + Server Actions
**Goal:** Fast development (2 hours max) with **high cohesion** and **low coupling**, ensuring modularity so it can be migrated to NestJS later.

---

## ⚙️ 1. Architecture Principles

1. Gunakan **Clean Modular Architecture**:

   - `domain` → entities, business logic
   - `usecases` → pure functions (auto-planning, stock operations)
   - `repositories` → database access (Prisma)
   - `services` → orchestrator combining repositories + usecases
   - `actions` → Server Actions that call services
   - `app` → Next.js routes (App Router) + UI components

2. **High Cohesion:**

   - Setiap folder fokus pada satu tanggung jawab (auth, warehouse, product).
   - Jangan campur UI dengan logic bisnis.

3. **Low Coupling:**

   - Gunakan dependency injection pola sederhana (service menerima repository lewat parameter).
   - Hindari import silang antar domain kecuali melalui interface.

---

## 📁 2. Folder Structure (under `/src`)

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (dashboard)/admin/page.tsx
│   ├── (dashboard)/manager/page.tsx
│   ├── (dashboard)/viewer/page.tsx
│   ├── layout.tsx
│   ├── middleware.ts
│   └── api/
│       ├── auth/
│       │   ├── login/
│       │   │   └── route.ts
│       │   └── register/
│       │       └── route.ts
│       └── warehouse/
│           ├── route.ts
│           └── [id]/
│               ├── putaway/route.ts
│               └── stock/route.ts
│
├── actions/
│   ├── auth.actions.ts
│   ├── warehouse.actions.ts
│   └── product.actions.ts
│
├── domain/
│   ├── entities/
│   │   ├── product.entity.ts
│   │   └── warehouse.entity.ts
│   └── value-objects/
│       └── location.ts
│
├── usecases/
│   ├── autoPlanning.usecase.ts
│   ├── putaway.usecase.ts
│   └── stockManagement.usecase.ts
│
├── repositories/
│   ├── product.repository.ts
│   └── warehouse.repository.ts
│
├── services/
│   ├── auth.service.ts
│   ├── warehouse.service.ts
│   └── product.service.ts
│
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── jwt.ts
│   └── utils.ts
│
└── middleware/
    ├── auth.middleware.ts
    └── role.middleware.ts
```

---

## 🔐 3. Authentication & Authorization

- Gunakan **NextAuth.js** dengan provider `Credentials` dan **JWT strategy**.
- Middleware `auth.middleware.ts`:

  - Validasi token JWT.
  - Inject user role ke `request.user`.

- Middleware `role.middleware.ts`:

  - Cek apakah user punya izin akses (Admin, Manager, Viewer).

- Role mapping (enums):

  ```ts
  export enum Role {
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    VIEWER = "VIEWER",
  }
  ```

---

## 🏗️ 4. Server Actions Rules

1. Setiap action di `/actions/*.actions.ts`:

   - Pure async function, misal:

     ```ts
     "use server";
     import { warehouseService } from "@/services/warehouse.service";

     export async function addWarehouse(input: AddWarehouseDTO) {
       return await warehouseService.create(input);
     }
     ```

2. **Tidak ada query langsung ke DB di server action** — selalu melalui service.
3. **Return data**: objek standar `{ success, message, data }`.
4. **Error Handling**: tangkap error di service, kirim ke UI dengan `throw new Error(message)`.
5. Setiap action bisa dipisah ke NestJS controller kelak karena interface-nya clean:

   ```ts
   // NestJS later:
   @Post('/warehouse')
   create(@Body() dto: AddWarehouseDTO) {
     return this.warehouseService.create(dto);
   }
   ```

---

## 🧠 5. Use Case Rules

- Semua logika seperti **Auto-Planning**, **FIFO lokasi**, **ambil stok**, dan **expired check** wajib ditulis sebagai pure function di folder `/usecases`.
- Contoh:

  ```ts
  export function autoPlanLocation(existing: string[]): string {
    const locations = ["A1", "A2", "B1", "B2"];
    return locations.find((l) => !existing.includes(l)) ?? "";
  }
  ```

---

## 🧩 6. Database Rules

- Gunakan **Prisma ORM + SQLite**.
- Struktur tabel minimal:

  - `User(id, email, password, role)`
  - `Warehouse(id, name)`
  - `Product(id, warehouseId, name, quantity, location, expiredDate)`

- Seeder via `/prisma/seed.ts` dengan admin default:

  ```ts
  { email: 'admin@wms.local', password: '123456', role: 'ADMIN' }
  ```

---

## 🎨 7. UI & UX Rules

- Gunakan **TailwindCSS** + **Shadcn/UI** (jika sempat).
- Satu dashboard per role:

  - Admin: manage warehouse & user.
  - Manager: receiving + put away + ambil stok.
  - Viewer: hanya lihat stok.

- Validasi UI:

  - Tombol _Put Away_ muncul hanya jika `!location`.
  - Tombol _Ambil_ disable jika `expired` atau `quantity == 0`.

---

## 🧱 8. Coding Standard

- Gunakan **TypeScript strict mode**.
- Semua service & repository harus punya interface.
- Hindari any, gunakan DTO (`AddWarehouseDTO`, `ProductInputDTO`, dll).
- Semua nama file lowercase dengan tanda hubung (`product.service.ts`).

---

## 🧪 9. Optional (Bonus)

- Unit test untuk `autoPlanning.usecase.ts` dan `stockManagement.usecase.ts` (Vitest).
- Dockerfile sederhana (optional).
- README singkat:

  - Cara run: `pnpm install && pnpm dev`
  - Admin login: `admin@wms.local / 123456`

---

## ✅ Deliverable Target

- **Fitur utama jalan end-to-end** (login → tambah gudang → receiving → auto-planning → put away → ambil stok → lihat stok).
- **Kode modular dan mudah diekstrak ke NestJS backend.**
