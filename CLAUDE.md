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

## UI Design Guidelines

**IMPORTANT**: Always use **Light Theme** for all UI components.

### Light Theme Standards

When creating or updating UI components, always apply these light theme patterns:

1. **Containers & Cards**:
   - Background: `bg-white`
   - Shadow: `shadow-sm`
   - Border: `border border-gray-200`
   - Rounded: `rounded-lg` or `rounded-md`

2. **Typography**:
   - Primary text: `text-gray-900`
   - Secondary text: `text-gray-700`
   - Muted text: `text-gray-500`
   - Labels: `text-sm font-medium text-gray-700`

3. **Tables**:
   - Container: `bg-white rounded-lg shadow-sm border border-gray-200`
   - Header: `bg-gray-50`
   - Dividers: `divide-y divide-gray-200`
   - Hover: `hover:bg-gray-50 transition-colors`

4. **Forms**:
   - Input (Complete): `w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none`
   - Input breakdown:
     - Base: `w-full bg-white border border-gray-300 rounded-md px-3 py-2`
     - Text: `text-gray-900 placeholder:text-gray-400`
     - Focus: `focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none`
   - Select (Complete): `w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none`
   - Select breakdown:
     - Base: `w-full bg-white border border-gray-300 rounded-md px-3 py-2`
     - Text: `text-gray-900`
     - Focus: `focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none`
   - Label: `text-sm font-medium text-gray-700 mb-2`
   - Spacing: Use `space-y-6` for form fields

5. **Buttons**:
   - Primary: `bg-blue-600 text-white hover:bg-blue-700`
   - Secondary: `bg-white border border-gray-300 text-gray-700 hover:bg-gray-50`
   - Danger: `text-red-600 hover:text-red-800`
   - Always add: `transition-colors`

6. **Alerts/Messages**:
   - Success: `bg-green-50 border border-green-200 text-green-700`
   - Error: `bg-red-50 border border-red-200 text-red-700`
   - Info: `bg-blue-50 border border-blue-200 text-blue-700`
   - Rounded: `rounded-md`

7. **Navigation**:
   - Active state: `bg-blue-50 text-blue-700`
   - Inactive: `text-gray-700 hover:bg-gray-100`
   - Always smooth transitions: `transition-colors`

8. **Layout**:
   - Main background: `bg-gray-50`
   - Content padding: `p-6` or `p-8`
   - Max width for forms: `max-w-2xl` or `max-w-md`
