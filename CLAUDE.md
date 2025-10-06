# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development

```bash
npm run dev          # Start Next.js development server (http://localhost:3000)
npm run build        # Build for production
npm run start        # Run production server
npm run lint         # Run ESLint
```

### Database

```bash
npm run db:migrate   # Run Prisma migrations (includes auto seed)
npm run db:seed      # Run seed manually
npm run db:studio    # Open Prisma Studio (database GUI)
npm run db:generate  # Generate Prisma Client
```

### Default Admin Credentials

- Email: `admin@wms.local`
- Password: `123456`

## Architecture Overview

This is a **Warehouse Management System** built with Next.js 14 using **Clean Modular Architecture** designed for easy migration to NestJS.

### Core Principles

1. **High Cohesion**: Each module focuses on a single responsibility
2. **Low Coupling**: Dependency injection pattern, interface-based design
3. **NestJS-Ready**: Architecture mirrors NestJS patterns (Services, Repositories, DTOs)

### Layer Architecture

```
domain/ → usecases/ → repositories/ → services/ → actions/ → app/
```

**Data Flow:**

- **Domain Layer** (`domain/`): Entities, value objects, interfaces - no dependencies
- **Use Cases** (`usecases/`): Pure functions for business logic (auto-planning, FIFO, stock validation)
- **Repositories** (`repositories/`): Database access via Prisma - interface-based
- **Services** (`services/`): Orchestrators combining repos + usecases
- **Server Actions** (`actions/`): Next.js server actions calling services
- **App Router** (`app/`): UI components and routes

### Key Architectural Rules

1. **Never query DB directly in server actions** - always go through services
2. **Use Cases = Pure Functions**: No side effects, testable in isolation
3. **Services use dependency injection**:
   ```ts
   export class ProductService {
     constructor(private productRepo: IProductRepository) {}
   }
   ```
4. **All server actions return**: `{ success: boolean, message: string, data?: any }`
5. **Strict TypeScript**: No `any`, always use DTOs/interfaces

### Authentication & Authorization

- **NextAuth.js** with JWT strategy (no database sessions)
- Three roles: `ADMIN`, `MANAGER`, `VIEWER`
- Middleware protects routes: `/admin/*`, `/manager/*`, `/dashboard/*`
- Auth helpers in `middleware/auth.middleware.ts` and `middleware/role.middleware.ts`

### Business Logic Highlights

1. **Auto-Planning** (`usecases/autoPlanning.usecase.ts`):

   - Automatically assigns empty warehouse locations (A1-A3, B1-B3, C1-C3)

2. **Put-Away** (`usecases/putaway.usecase.ts`):

   - Only products without location can be put-away
   - Validates location isn't already occupied

3. **Stock Management** (`usecases/stockManagement.usecase.ts`):
   - FIFO implementation (sorts by expiredDate → createdAt)
   - Validates stock availability, expiry, and location before taking

### Database Schema (Prisma + SQLite)

- `User`: id, email, password (hashed), role (enum)
- `Warehouse`: id, name
- `Product`: id, warehouseId, name, quantity, location (nullable), expiredDate (nullable)

**Important**: Products start with `location: null` after receiving. Location is assigned during put-away.

## Development Workflow

### Adding New Features

1. **Domain Layer**: Define entities/value objects in `domain/entities/`
2. **Use Case**: Write pure business logic in `usecases/`
3. **Repository**: Add DB methods in `repositories/` with interface
4. **Service**: Orchestrate in `services/` (inject repository)
5. **Server Action**: Create action in `actions/` calling service
6. **UI**: Build forms/pages in `app/` using server actions

### Migration to NestJS

The architecture is already aligned:

- **Services** → `@Injectable()` NestJS Services
- **Repositories** → NestJS Repositories (keep Prisma or switch to TypeORM)
- **Server Actions** → NestJS Controllers (`@Post()`, `@Get()`)
- **Middleware** → NestJS Guards (`@UseGuards()`)

Example migration:

```ts
// Next.js Server Action
export async function createWarehouse(input: CreateWarehouseInput) {
  return await warehouseService.create(input);
}

// NestJS Controller
@Post('/warehouse')
create(@Body() dto: CreateWarehouseInput) {
  return this.warehouseService.create(dto);
}
```

## Important Files

- `docs/development-rules.md`: Detailed architecture and coding standards
- `prisma/schema.prisma`: Database schema
- `prisma/seed.ts`: Database seeder (creates admin user)
- `src/lib/prisma.ts`: Prisma client singleton
- `src/lib/auth.ts`: NextAuth configuration
- `src/middleware.ts`: Route protection middleware

## Path Aliases

Use `@/` for imports from `src/`:

```ts
import { productService } from "@/services/product.service";
```

## Environment Variables

Required in `.env`:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret"
```
