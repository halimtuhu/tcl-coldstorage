# 📦 Warehouse Management System (WMS)

Sistem manajemen gudang berbasis Next.js 14 dengan Clean Modular Architecture yang mudah dimigrasikan ke NestJS.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite + Prisma ORM
- **Auth**: NextAuth.js (JWT Strategy)
- **Language**: TypeScript (Strict Mode)
- **Styling**: TailwindCSS

## 📐 Architecture

Proyek ini menggunakan **Clean Modular Architecture** dengan prinsip:

- ✅ **High Cohesion**: Setiap modul fokus pada satu tanggung jawab
- ✅ **Low Coupling**: Dependency injection & interface-based
- ✅ **Mudah Migrasi**: Siap dipindahkan ke NestJS

### Folder Structure

```
src/
├── domain/          # Entities & Value Objects
├── usecases/        # Business Logic (Pure Functions)
├── repositories/    # Database Access Layer
├── services/        # Orchestrator (Repos + Usecases)
├── actions/         # Server Actions
├── middleware/      # Auth & Role Middleware
├── lib/            # Utilities (prisma, auth, jwt)
└── app/            # Next.js Routes & UI
```

## ⚙️ Setup & Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Database sudah dikonfigurasi menggunakan SQLite. Jalankan migrasi:

```bash
npm run db:migrate
```

Seeder akan otomatis membuat admin user:

- **Email**: `admin@wms.local`
- **Password**: `123456`

### 3. Environment Variables

File `.env` sudah dibuat dengan konfigurasi default:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret-key-change-in-production"
```

⚠️ **PENTING**: Ganti secret keys di production!

### 4. Run Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## 📚 Available Scripts

```bash
npm run dev          # Run development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migration
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
npm run db:generate  # Generate Prisma Client
```

## 🔑 User Roles

| Role    | Permissions                                  |
| ------- | -------------------------------------------- |
| ADMIN   | Manage warehouses, users, and all operations |
| MANAGER | Receiving, put-away, take stock operations   |
| VIEWER  | View stock only (read-only)                  |

## 🎯 Main Features

1. **Authentication & Authorization**

   - Login/Register with NextAuth.js
   - JWT-based session
   - Role-based access control

2. **Warehouse Management** (Admin)

   - Create/Edit/Delete warehouses
   - Manage users

3. **Stock Operations** (Manager)

   - **Receiving**: Add new products
   - **Auto-Planning**: Sistem otomatis pilih lokasi kosong
   - **Put-Away**: Assign lokasi ke produk
   - **Take Stock**: Ambil stok dengan validasi (FIFO, expired check)

4. **Stock Viewing** (Viewer)
   - View all products
   - Filter by warehouse
   - Check stock status & expiry

## 🧩 Architecture Details

### Domain Layer

- `entities/`: Product, Warehouse, User entities
- `value-objects/`: Location value object

### Use Cases (Pure Functions)

- `autoPlanning.usecase.ts`: Auto-assign lokasi kosong
- `putaway.usecase.ts`: Validasi put-away
- `stockManagement.usecase.ts`: FIFO, expired check, stock calculations

### Services

- `auth.service.ts`: Login, register
- `warehouse.service.ts`: CRUD warehouses
- `product.service.ts`: CRUD products + business logic

### Server Actions

- `auth.actions.ts`
- `warehouse.actions.ts`
- `product.actions.ts`

Semua server action menggunakan pattern `"use server"` dan memanggil services.

## 🔄 Migration to NestJS

Arsitektur sudah siap untuk migrasi ke NestJS:

1. **Services** → NestJS Services
2. **Repositories** → NestJS Repositories (TypeORM/Prisma)
3. **Server Actions** → NestJS Controllers
4. **Middleware** → NestJS Guards

Contoh migrasi:

```typescript
// Server Action (Next.js)
export async function createWarehouse(input: CreateWarehouseInput) {
  return await warehouseService.create(input);
}

// Controller (NestJS)
@Post('/warehouse')
create(@Body() dto: CreateWarehouseInput) {
  return this.warehouseService.create(dto);
}
```

## 📝 Business Rules

1. **Auto-Planning**

   - Sistem otomatis pilih lokasi kosong (A1-A3, B1-B3, C1-C3)
   - FIFO location assignment

2. **Put-Away**

   - Hanya produk tanpa lokasi bisa di-putaway
   - Validasi lokasi tidak boleh duplikat

3. **Take Stock**
   - Cek stok > 0
   - Validasi expired date
   - Produk harus sudah di-putaway
   - Implementasi FIFO (prioritas expired date → created date)

## 🧪 Testing

```bash
# Run tests (jika sudah setup)
npm run test
```

## 📖 Documentation

Untuk detail development rules dan guidelines, lihat:

- [Development Rules](docs/development-rules.md)

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

MIT License - feel free to use this project for learning or production.

---

**Built with ❤️ using Clean Architecture principles**
