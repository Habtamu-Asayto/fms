# FMS — Developer Guide

> **Fertilizer Management System** — Full-stack application with NestJS backend, Next.js frontend, and Flutter mobile app.
>
> This guide is for new developers joining the project. It covers architecture, conventions, and step-by-step instructions for adding new modules.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Tech Stack](#2-tech-stack)
- [3. Getting Started](#3-getting-started)
- [4. Backend Architecture (NestJS)](#4-backend-architecture-nestjs)
  - [4.1 Directory Structure](#41-directory-structure)
  - [4.2 Clean Architecture Layers](#42-clean-architecture-layers)
  - [4.3 Request Lifecycle](#43-request-lifecycle)
  - [4.4 Database & Prisma](#44-database--prisma)
  - [4.5 Authentication & Authorization](#45-authentication--authorization)
  - [4.6 Shared Utilities](#46-shared-utilities)
  - [4.7 API Response Format](#47-api-response-format)
  - [4.8 Step-by-Step: Adding a New Backend Module](#48-step-by-step-adding-a-new-backend-module)
- [5. Frontend Architecture (Next.js)](#5-frontend-architecture-nextjs)
  - [5.1 Directory Structure](#51-directory-structure)
  - [5.2 Clean Architecture Layers](#52-clean-architecture-layers)
  - [5.3 BFF Proxy Pattern](#53-bff-proxy-pattern)
  - [5.4 Authentication & RBAC](#54-authentication--rbac)
  - [5.5 Key Patterns & Components](#55-key-patterns--components)
  - [5.6 State Management](#56-state-management)
  - [5.7 Step-by-Step: Adding a New Frontend Module](#57-step-by-step-adding-a-new-frontend-module)
- [6. Adding a Complete Feature End-to-End](#6-adding-a-complete-feature-end-to-end)
- [7. Environment Variables](#7-environment-variables)
- [8. Database Migrations](#8-database-migrations)
- [9. Coding Conventions](#9-coding-conventions)
- [10. Common Patterns Reference](#10-common-patterns-reference)

---

## 1. Project Overview

FMS manages the Ethiopian fertilizer supply chain from farmer demand registration through allocation, distribution, and sale. The system is organized into these business domains:

| Domain | Description |
|--------|-------------|
| **RBAC** | Users, Roles, Permissions, Audit Logs |
| **Geography** | Region → Zone → Woreda → Kebele (Ethiopian administrative hierarchy) |
| **Master Data** | Fertilizer Types, Crop Categories/Types, Seasons, Budget Years, Unions, Destinations, Cooperatives |
| **Demand** | Farmer registration, fertilizer demand collection, stop adjustments |
| **Sales** | Allocations → Destination Receipts → PC Receipts → Sales |
| **Admin** | Demand Windows, System Configuration |
| **Dashboard** | Analytics and reporting endpoints |

---

## 2. Tech Stack

### Backend (`fms-backend/`)
| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | 11.x | Application framework |
| TypeScript | 5.7 | Language |
| Prisma | 7.5 | ORM + migrations |
| PostgreSQL | 15+ | Database |
| Zod | 4.x | Runtime DTO validation |
| Passport + JWT | — | Authentication |
| Swagger | — | API documentation (`/api/docs`) |
| Helmet + Throttler | — | Security + rate limiting |

### Frontend (`fms-frontend/`)
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.x | React framework (App Router) |
| React | 19.x | UI library |
| TypeScript | 5.x | Language |
| NextAuth v5 | 5.0-beta | Authentication (JWT strategy) |
| TanStack Query | 5.x | Server-state management |
| Zustand | 5.x | Client-state management |
| shadcn/ui | 4.x | Component library |
| Tailwind CSS | 4.x | Styling |
| Axios | 1.x | HTTP client |
| Formik + Zod | — | Form handling + validation |
| Recharts | 3.x | Dashboard charts |

---

## 3. Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- pnpm or npm

### Backend Setup
```bash
cd fms-backend
npm install
cp .env.example .env          # Configure DATABASE_URL, JWT_SECRET, etc.
 
npx prisma migrate dev         # Run migrations
npx prisma generate
npx ts-node prisma/seeds/seed.ts  # Seed data (idempotent, safe to re-run)

npm run start:dev              # Starts on port 4000
```

### Frontend Setup
```bash
cd fms-frontend
npm install
cp .env.example .env.local     # Configure BACKEND_URL, NEXTAUTH_SECRET, etc.
npm run dev                    # Starts on port 3016
```

### Default Credentials
| User | Password | Role |
|------|----------|------|
| `admin@fms.com` | `Admin@123456` | super_admin |
| `user@fms.com` | `User@123456` | user |

### Useful URLs
| URL | Description |
|-----|-------------|
| `http://localhost:4000/api/docs` | Swagger API documentation |
| `http://localhost:4000/api/v1/...` | Backend API |
| `http://localhost:3016` | Frontend |
| `http://localhost:3016/api/v1/...` | BFF proxy to backend |

---

## 4. Backend Architecture (NestJS)

### 4.1 Directory Structure

```
fms-backend/src/
├── main.ts                          # Bootstrap, global pipes/filters/interceptors
├── app.module.ts                    # Root module — imports all feature modules
│
├── domain/                          # LAYER 1: Domain (innermost)
│   └── <module>/
│       ├── entities/                # Entity interfaces (pure TypeScript)
│       │   └── <entity>.entity.ts
│       ├── repositories/            # Repository interfaces (contracts)
│       │   └── <entity>.repository.ts
│       └── services/                # Domain services (pure business logic, optional)
│           └── <module>.service.ts
│
├── application/                     # LAYER 2: Application
│   └── <module>/
│       ├── dto/                     # Zod validation schemas + TypeScript types
│       │   └── <module>.dto.ts
│       └── use-cases/               # Injectable use case classes
│           └── <entity>.usecases.ts
│
├── infrastructure/                  # LAYER 3: Infrastructure
│   └── <module>/
│       └── database/
│           ├── entities/            # ORM mappers (Prisma → domain entity)
│           │   └── <entity>.orm-entity.ts
│           └── repositories/        # Prisma repository implementations
│               └── <entity>.repository.impl.ts
│
├── presentation/                    # LAYER 4: Presentation (outermost)
│   └── <module>/
│       ├── <module>.module.ts       # NestJS module definition
│       ├── controllers/             # HTTP controllers
│       │   └── <entity>.controller.ts
│       └── providers/               # DI provider bindings
│           └── <module>.providers.ts
│
└── shared/                          # Cross-cutting concerns
    ├── constants/                   # DI tokens, audit action names
    ├── dto/                         # PaginationQuery, ApiResponse
    ├── enums/                       # Permission enums
    ├── filters/                     # GlobalExceptionFilter
    ├── interceptors/                # LoggingInterceptor, TransformInterceptor
    ├── interfaces/                  # ICurrentUser, IJwtPayload, IPaginationMeta
    ├── pipes/                       # ZodValidationPipe
    └── utils/                       # PasswordUtil, PaginationUtil, StringUtil
```

### 4.2 Clean Architecture Layers

The backend follows **strict Clean Architecture** with dependency inversion. Dependencies only flow inward.

```
┌──────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER                                       │
│  Controllers, Modules, Guards, Decorators                 │
│  (NestJS-specific — HTTP request/response handling)       │
│  • Receives HTTP requests                                 │
│  • Validates input via ZodValidationPipe                  │
│  • Calls use cases                                        │
│  • Returns response (auto-wrapped by TransformInterceptor)│
├──────────────────────────────────────────────────────────┤
│  APPLICATION LAYER                                        │
│  Use Cases (Injectable classes) + DTOs (Zod schemas)      │
│  • Each use case = one business operation                 │
│  • Orchestrates: repo calls, audit logging, error throws  │
│  • Depends on domain interfaces, NOT implementations      │
├──────────────────────────────────────────────────────────┤
│  DOMAIN LAYER (innermost — zero framework dependencies)   │
│  Entity interfaces, Repository interfaces, Domain Services│
│  • Pure TypeScript — no NestJS, no Prisma imports         │
│  • Defines WHAT operations exist, not HOW they work       │
│  • Domain services contain pure business rules            │
├──────────────────────────────────────────────────────────┤
│  INFRASTRUCTURE LAYER                                     │
│  Prisma repository implementations + ORM mappers          │
│  • Implements repository interfaces from domain layer     │
│  • Talks to PostgreSQL via PrismaService                  │
│  • Handles soft-delete filtering, audit fields            │
├──────────────────────────────────────────────────────────┤
│  SHARED LAYER (cross-cutting)                             │
│  Constants, DTOs, Filters, Interceptors, Pipes, Utils     │
│  • Used by any layer                                      │
│  • Contains framework-specific utilities                  │
└──────────────────────────────────────────────────────────┘
```

#### Dependency Inversion in Practice

Instead of use cases depending on Prisma repositories directly, we use **Symbol-based injection tokens**:

```
Domain layer defines:     IRegionRepository (interface)
Infrastructure implements: PrismaRegionRepository (class)
Shared layer defines:      GEOGRAPHY_TOKENS.REGION_REPOSITORY (Symbol token)
Providers file binds:      { provide: GEOGRAPHY_TOKENS.REGION_REPOSITORY, useClass: PrismaRegionRepository }
Use case injects:          @Inject(GEOGRAPHY_TOKENS.REGION_REPOSITORY) private repo: IRegionRepository
```

This means you can swap Prisma for any other data source without changing domain or application layer code.

### 4.3 Request Lifecycle

```
HTTP Request
    │
    ▼
┌─ Global Guards (applied in order) ──────────────────┐
│  1. JwtAuthGuard  — verify JWT (skip if @Public())  │
│  2. RolesGuard    — check @Roles() (super_admin     │
│                     bypasses)                        │
│  3. PermissionsGuard — check @Permissions()          │
│  4. ThrottlerGuard   — rate limiting                 │
└─────────────────────────────────────────────────────┘
    │
    ▼
┌─ Controller Method ─────────────────────────────────┐
│  @Query(new ZodValidationPipe(Schema)) → validates  │
│  @Body(new ZodValidationPipe(Schema))  → validates  │
│  @CurrentUser() → extracts user from JWT            │
│  Calls use case → use case returns data             │
└─────────────────────────────────────────────────────┘
    │
    ▼
┌─ Global Interceptors ───────────────────────────────┐
│  1. LoggingInterceptor  — logs method + duration    │
│  2. TransformInterceptor — wraps in ApiResponseDto: │
│     { success, message, data, timestamp }           │
└─────────────────────────────────────────────────────┘
    │
    ▼
┌─ GlobalExceptionFilter (if error) ──────────────────┐
│  Catches all exceptions → structured error response │
│  { success: false, message, errors?, timestamp }    │
└─────────────────────────────────────────────────────┘
    │
    ▼
HTTP Response
```

### 4.4 Database & Prisma

**Schema location:** `prisma/schema.prisma`

**Common model patterns:**
```prisma
model Example {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @db.VarChar(200)
  code      String   @unique @db.VarChar(20)
  isActive  Boolean  @default(true) @map("is_active")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")       // Soft delete
  createdBy String?  @db.Uuid @map("created_by")
  updatedBy String?  @db.Uuid @map("updated_by")
  @@map("examples")                             // Table name
}
```

**PrismaService helpers** (available in all repo implementations):
```typescript
this.prisma.softDeleteFilter()  // → { deletedAt: null }
this.prisma.auditCreate(userId) // → { createdBy: userId, updatedBy: userId }
this.prisma.auditUpdate(userId) // → { updatedBy: userId }
this.prisma.softDelete()        // → { deletedAt: new Date() }
```

### 4.5 Authentication & Authorization

**Guards** are applied globally in `AppModule`. All routes require authentication by default.

| Decorator | Effect |
|-----------|--------|
| `@Public()` | Skips JWT authentication |
| `@Roles('admin', 'manager')` | Requires user to have ANY of the listed roles |
| `@Permissions('geography:read')` | Requires user to have the permission |
| `@CurrentUser()` | Injects `ICurrentUser` (id, email, roles, permissions) |

**Permission format:** `module:action` (e.g., `geography:read`, `demand:create`, `users:delete`)

**Super admin** (`super_admin` role) bypasses all role and permission checks.

### 4.6 Shared Utilities

| Utility | Location | Methods |
|---------|----------|---------|
| `PaginationUtil` | `shared/utils` | `calculateSkip(page, limit)`, `buildMeta(page, limit, total)` |
| `PasswordUtil` | `shared/utils` | `hash(password)`, `compare(plain, hash)` |
| `ZodValidationPipe` | `shared/pipes` | Validates `@Query`/`@Body` against Zod schema |
| `PaginationQuerySchema` | `shared/dto` | Base Zod schema: page, limit, sortBy, sortOrder, search |
| `TransformInterceptor` | `shared/interceptors` | Wraps all responses in `{ success, message, data, timestamp }` |

### 4.7 API Response Format

**All endpoints** return a consistent envelope:

```jsonc
// Success
{
  "success": true,
  "message": "Success",
  "data": { /* ... */ },
  "timestamp": "2026-03-28T10:00:00.000Z"
}

// Paginated
{
  "success": true,
  "message": "Success",
  "data": {
    "items": [ /* ... */ ],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrevious": false
    }
  },
  "timestamp": "2026-03-28T10:00:00.000Z"
}

// Error
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" }
  ],
  "timestamp": "2026-03-28T10:00:00.000Z"
}
```

---

### 4.8 Step-by-Step: Adding a New Backend Module

> **Example:** Adding a `Warehouse` module with CRUD operations.

#### Step 1: Define the Prisma Model

Edit `prisma/schema.prisma`:

```prisma
model Warehouse {
  id          String    @id @default(uuid()) @db.Uuid
  name        String    @db.VarChar(200)
  code        String    @unique @db.VarChar(20)
  location    String?   @db.VarChar(500)
  capacity    Float     @default(0)
  isActive    Boolean   @default(true) @map("is_active")
  kebeleId    String    @db.Uuid @map("kebele_id")
  kebele      Kebele    @relation(fields: [kebeleId], references: [id])
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  deletedAt   DateTime? @map("deleted_at")
  createdBy   String?   @db.Uuid @map("created_by")
  updatedBy   String?   @db.Uuid @map("updated_by")

  @@index([deletedAt])
  @@index([kebeleId])
  @@map("warehouses")
}
```

Run migration:
```bash
npx prisma migrate dev --name add_warehouse
npx prisma generate
```

#### Step 2: Define DI Tokens

Create or update `src/shared/constants/warehouse.constants.ts`:

```typescript
export const WAREHOUSE_TOKENS = {
  WAREHOUSE_REPOSITORY: Symbol('IWarehouseRepository'),
};
```

Export in `src/shared/constants/index.ts`.

#### Step 3: Domain Layer — Entity + Repository Interface

**`src/domain/warehouse/entities/warehouse.entity.ts`**
```typescript
export interface WarehouseEntity {
  id: string;
  name: string;
  code: string;
  location: string | null;
  capacity: number;
  isActive: boolean;
  kebeleId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface WarehouseResponseModel {
  id: string;
  name: string;
  code: string;
  location: string | null;
  capacity: number;
  isActive: boolean;
  kebele?: { id: string; name: string };
  createdAt: Date;
  updatedAt: Date;
}
```

**`src/domain/warehouse/entities/index.ts`**
```typescript
export * from './warehouse.entity';
```

**`src/domain/warehouse/repositories/warehouse.repository.ts`**
```typescript
export interface IWarehouseRepository {
  findAll(query: {
    page: number; limit: number; sortBy: string; sortOrder: string;
    search?: string; isActive?: boolean; kebeleId?: string;
  }): Promise<{ items: any[]; total: number }>;
  findById(id: string): Promise<any | null>;
  create(data: any, userId?: string): Promise<any>;
  update(id: string, data: any, userId?: string): Promise<any>;
  softDelete(id: string, userId?: string): Promise<void>;
  lookup(kebeleId?: string): Promise<any[]>;
}
```

**`src/domain/warehouse/repositories/index.ts`**
```typescript
export * from './warehouse.repository';
```

#### Step 4: Application Layer — DTOs + Use Cases

**`src/application/warehouse/dto/warehouse.dto.ts`**
```typescript
import { z } from 'zod';
import { PaginationQuerySchema } from '../../../shared/dto';

export const CreateWarehouseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  location: z.string().max(500).optional(),
  capacity: z.number().min(0).default(0),
  isActive: z.boolean().optional().default(true),
  kebeleId: z.string().uuid('Invalid kebele ID'),
});

export const UpdateWarehouseSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  location: z.string().max(500).optional(),
  capacity: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
  kebeleId: z.string().uuid().optional(),
});

export const WarehouseQuerySchema = PaginationQuerySchema.extend({
  isActive: z.coerce.boolean().optional(),
  kebeleId: z.string().uuid().optional(),
});

export type CreateWarehouseDto = z.infer<typeof CreateWarehouseSchema>;
export type UpdateWarehouseDto = z.infer<typeof UpdateWarehouseSchema>;
export type WarehouseQueryDto = z.infer<typeof WarehouseQuerySchema>;
```

**`src/application/warehouse/dto/index.ts`**
```typescript
export * from './warehouse.dto';
```

**`src/application/warehouse/use-cases/warehouse.usecases.ts`**
```typescript
import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { WAREHOUSE_TOKENS } from '../../../shared/constants';
import { REPOSITORY_TOKENS } from '../../../shared/constants';
import { PaginationUtil } from '../../../shared/utils';
import { IWarehouseRepository } from '../../../domain/warehouse/repositories';
import { IAuditRepository } from '../../../domain/rbac/repositories';
// import mapper
import { WarehouseMapper } from '../../../infrastructure/warehouse/database/entities';

@Injectable()
export class GetWarehousesUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
  ) {}

  async execute(query: any) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: WarehouseMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Warehouse not found');
    return WarehouseMapper.toResponseDto(item);
  }
}

@Injectable()
export class CreateWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(data: any, userId: string) {
    const warehouse = await this.repo.create(data, userId);
    await this.auditRepo.create({
      action: 'WAREHOUSE_CREATED',
      entity: 'Warehouse',
      entityId: warehouse.id,
      userId,
      newValues: data,
    });
    return WarehouseMapper.toResponseDto(warehouse);
  }
}

@Injectable()
export class UpdateWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, data: any, userId: string) {
    const old = await this.repo.findById(id);
    if (!old) throw new NotFoundException('Warehouse not found');
    const updated = await this.repo.update(id, data, userId);
    await this.auditRepo.create({
      action: 'WAREHOUSE_UPDATED',
      entity: 'Warehouse',
      entityId: id,
      userId,
      oldValues: old,
      newValues: data,
    });
    return WarehouseMapper.toResponseDto(updated);
  }
}

@Injectable()
export class DeleteWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Warehouse not found');
    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      action: 'WAREHOUSE_DELETED',
      entity: 'Warehouse',
      entityId: id,
      userId,
    });
  }
}

@Injectable()
export class LookupWarehousesUseCase {
  constructor(
    @Inject(WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY)
    private readonly repo: IWarehouseRepository,
  ) {}

  async execute(kebeleId?: string) {
    return this.repo.lookup(kebeleId);
  }
}
```

**`src/application/warehouse/use-cases/index.ts`**
```typescript
export * from './warehouse.usecases';
```

#### Step 5: Infrastructure Layer — Mapper + Repository Implementation

**`src/infrastructure/warehouse/database/entities/warehouse.orm-entity.ts`**
```typescript
export const WAREHOUSE_INCLUDE = {
  kebele: { select: { id: true, name: true } },
};

export class WarehouseMapper {
  static toResponseDto(warehouse: any) {
    return {
      id: warehouse.id,
      name: warehouse.name,
      code: warehouse.code,
      location: warehouse.location,
      capacity: warehouse.capacity,
      isActive: warehouse.isActive,
      kebele: warehouse.kebele
        ? { id: warehouse.kebele.id, name: warehouse.kebele.name }
        : undefined,
      createdAt: warehouse.createdAt,
      updatedAt: warehouse.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((i) => WarehouseMapper.toResponseDto(i));
  }
}
```

**`src/infrastructure/warehouse/database/entities/index.ts`**
```typescript
export * from './warehouse.orm-entity';
```

**`src/infrastructure/warehouse/database/repositories/warehouse.repository.impl.ts`**
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { PaginationUtil } from '../../../../shared/utils';
import { IWarehouseRepository } from '../../../../domain/warehouse/repositories';
import { WAREHOUSE_INCLUDE } from '../entities';

@Injectable()
export class PrismaWarehouseRepository implements IWarehouseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: any) {
    const where: any = { ...this.prisma.softDeleteFilter() };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.kebeleId) where.kebeleId = query.kebeleId;

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);
    const [items, total] = await Promise.all([
      this.prisma.warehouse.findMany({
        where,
        include: WAREHOUSE_INCLUDE,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        skip,
        take: query.limit,
      }),
      this.prisma.warehouse.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.warehouse.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.warehouse.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.warehouse.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.warehouse.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup(kebeleId?: string) {
    return this.prisma.warehouse.findMany({
      where: {
        isActive: true,
        ...this.prisma.softDeleteFilter(),
        ...(kebeleId ? { kebeleId } : {}),
      },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
```

**`src/infrastructure/warehouse/database/repositories/index.ts`**
```typescript
export * from './warehouse.repository.impl';
```

**`src/infrastructure/warehouse/database/index.ts`**
```typescript
export * from './entities';
export * from './repositories';
```

#### Step 6: Presentation Layer — Controller + Module + Providers

**`src/presentation/warehouse/controllers/warehouse.controller.ts`**
```typescript
import { Controller, Get, Post, Put, Delete, Param, Query, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Permissions, CurrentUser } from '../../rbac/decorators';
import { ZodValidationPipe } from '../../../shared/pipes';
import { ICurrentUser } from '../../../shared/interfaces';
import {
  CreateWarehouseSchema, UpdateWarehouseSchema, WarehouseQuerySchema,
  CreateWarehouseDto, UpdateWarehouseDto, WarehouseQueryDto,
} from '../../../application/warehouse/dto';
import {
  GetWarehousesUseCase, GetWarehouseUseCase,
  CreateWarehouseUseCase, UpdateWarehouseUseCase,
  DeleteWarehouseUseCase, LookupWarehousesUseCase,
} from '../../../application/warehouse/use-cases';

@ApiTags('Warehouses')
@Controller('warehouses')
export class WarehouseController {
  constructor(
    private readonly getWarehouses: GetWarehousesUseCase,
    private readonly getWarehouse: GetWarehouseUseCase,
    private readonly createWarehouse: CreateWarehouseUseCase,
    private readonly updateWarehouse: UpdateWarehouseUseCase,
    private readonly deleteWarehouse: DeleteWarehouseUseCase,
    private readonly lookupWarehouses: LookupWarehousesUseCase,
  ) {}

  @Get()
  @Permissions('warehouse:read')
  findAll(@Query(new ZodValidationPipe(WarehouseQuerySchema)) query: WarehouseQueryDto) {
    return this.getWarehouses.execute(query);
  }

  @Get('lookup')
  @Permissions('warehouse:read')
  lookup(@Query('kebeleId') kebeleId?: string) {
    return this.lookupWarehouses.execute(kebeleId);
  }

  @Get(':id')
  @Permissions('warehouse:read')
  findOne(@Param('id') id: string) {
    return this.getWarehouse.execute(id);
  }

  @Post()
  @Permissions('warehouse:create')
  create(
    @Body(new ZodValidationPipe(CreateWarehouseSchema)) dto: CreateWarehouseDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createWarehouse.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('warehouse:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateWarehouseSchema)) dto: UpdateWarehouseDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateWarehouse.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('warehouse:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteWarehouse.execute(id, user.id);
  }
}
```

**`src/presentation/warehouse/controllers/index.ts`**
```typescript
export * from './warehouse.controller';
```

**`src/presentation/warehouse/providers/warehouse.providers.ts`**
```typescript
import { Provider } from '@nestjs/common';
import { WAREHOUSE_TOKENS, REPOSITORY_TOKENS } from '../../../shared/constants';
import { PrismaWarehouseRepository } from '../../../infrastructure/warehouse/database/repositories';
import { PrismaAuditRepository } from '../../../infrastructure/rbac/database/repositories';
import {
  GetWarehousesUseCase, GetWarehouseUseCase,
  CreateWarehouseUseCase, UpdateWarehouseUseCase,
  DeleteWarehouseUseCase, LookupWarehousesUseCase,
} from '../../../application/warehouse/use-cases';

export const repositoryProviders: Provider[] = [
  { provide: WAREHOUSE_TOKENS.WAREHOUSE_REPOSITORY, useClass: PrismaWarehouseRepository },
  { provide: REPOSITORY_TOKENS.AUDIT_REPOSITORY, useClass: PrismaAuditRepository },
];

export const useCaseProviders: Provider[] = [
  GetWarehousesUseCase,
  GetWarehouseUseCase,
  CreateWarehouseUseCase,
  UpdateWarehouseUseCase,
  DeleteWarehouseUseCase,
  LookupWarehousesUseCase,
];
```

**`src/presentation/warehouse/warehouse.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { WarehouseController } from './controllers';
import { repositoryProviders, useCaseProviders } from './providers/warehouse.providers';

@Module({
  controllers: [WarehouseController],
  providers: [...repositoryProviders, ...useCaseProviders],
  exports: [...repositoryProviders],
})
export class WarehouseModule {}
```

#### Step 7: Register the Module

In `src/app.module.ts`, add the import:
```typescript
import { WarehouseModule } from './presentation/warehouse/warehouse.module';

@Module({
  imports: [
    // ... existing modules
    WarehouseModule,
  ],
  // ...
})
```

#### Step 8: Seed Permissions

In `prisma/seeds/seed.ts`, add `warehouse` permissions:
```typescript
{ module: 'warehouse', action: 'create' },
{ module: 'warehouse', action: 'read' },
{ module: 'warehouse', action: 'update' },
{ module: 'warehouse', action: 'delete' },
{ module: 'warehouse', action: 'export' },
{ module: 'warehouse', action: 'manage' },
```

Re-run seeds: `npx ts-node prisma/seeds/seed.ts`

#### Backend Module Checklist

```
✅ prisma/schema.prisma          — Model defined, migration run
✅ shared/constants/             — DI tokens
✅ domain/warehouse/entities/     — Entity + Response interfaces
✅ domain/warehouse/repositories/ — Repository interface
✅ application/warehouse/dto/     — Zod schemas + types
✅ application/warehouse/use-cases/ — 6 use case classes
✅ infrastructure/warehouse/database/entities/     — ORM mapper
✅ infrastructure/warehouse/database/repositories/ — Prisma impl
✅ presentation/warehouse/controllers/  — HTTP controller
✅ presentation/warehouse/providers/    — DI bindings
✅ presentation/warehouse/warehouse.module.ts — Module
✅ app.module.ts                 — Module imported
✅ Seeds                         — Permissions created
```

---

## 5. Frontend Architecture (Next.js)

### 5.1 Directory Structure

```
fms-frontend/src/
├── middleware.ts                    # NextAuth session check for all routes
├── app/
│   ├── globals.css                 # Tailwind v4 + shadcn theme tokens
│   ├── layout.tsx                  # Root layout with <Providers>
│   ├── page.tsx                    # Redirects to /dashboard
│   ├── login/page.tsx              # Login page
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts  # NextAuth handlers
│   │   └── v1/
│   │       ├── [...path]/route.ts  # BFF proxy to NestJS
│   │       └── _lib/bff.ts        # Proxy helper functions
│   └── (authenticated)/
│       ├── layout.tsx              # Auth check + AppShell
│       ├── dashboard/page.tsx
│       ├── users/page.tsx
│       ├── geography/regions/page.tsx
│       ├── demand/farmers/page.tsx
│       └── ...                     # All feature pages
│ 
├── domain/                         # LAYER 1: Domain (pure types)
│   ├── shared/entities/index.ts    # ApiResponse, PaginatedResponse, SessionUser
│   ├── rbac/
│   │   ├── entities/index.ts       # User, Role, Permission types
│   │   └── services/
│   │       └── rbac-domain.service.ts  # Permission checking logic
│   ├── geography/entities/index.ts
│   ├── demand/entities/index.ts
│   ├── master-data/entities/index.ts
│   └── sales/entities/index.ts
│
├── infrastructure/                 # LAYER 2: API implementations
│   ├── rbac/
│   │   ├── auth/auth.config.ts     # NextAuth v5 configuration
│   │   └── api/
│   │       ├── api-client.ts       # Shared Axios instance (/api/v1)
│   │       ├── users.api.ts
│   │       ├── roles.api.ts
│   │       └── permissions.api.ts
│   ├── geography/api/geography.api.ts
│   ├── demand/api/demand.api.ts
│   ├── master-data/api/master-data.api.ts
│   ├── sales/api/sales.api.ts
│   ├── dashboard/api/dashboard.api.ts
│   ├── admin/api/admin.api.ts
│   └── upload/api/upload.api.ts
│
├── presentation/                   # LAYER 3: React components
│   ├── components/
│   │   ├── layout/                 # AppShell, AppSidebar, AppHeader
│   │   ├── shared/                 # CrudPage, SearchInput, Pagination, etc.
│   │   ├── ui/                     # shadcn/ui components (26+)
│   │   ├── providers.tsx           # SessionProvider, QueryClient, Toaster
│   │   └── <domain>/              # Domain-specific form dialogs
│   ├── hooks/
│   │   └── useAuth.ts             # Session + permission checking
│   ├── guards/
│   │   └── PermissionGate.tsx     # Declarative permission component
│   └── utils/
│       └── export.ts              # CSV/Excel/Print utilities
│
└── shared/                         # Cross-cutting
    ├── constants/rbac.constants.ts # AUDIT_ACTIONS
    ├── stores/
    │   ├── sidebar.store.ts       # Zustand (collapsed state)
    │   └── modal.store.ts         # Zustand (modal open/close)
    └── utils/cn.ts                # clsx + tailwind-merge
```

### 5.2 Clean Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER (React Components)                   │
│  Pages (app/), Components, Hooks, Guards                 │
│  • Page components call infrastructure APIs via          │
│    TanStack Query (useQuery/useMutation)                │
│  • Permission-gated rendering via PermissionGate         │
│  • CrudPage<T> provides generic CRUD UI pattern          │
├─────────────────────────────────────────────────────────┤
│  INFRASTRUCTURE LAYER (API Clients)                      │
│  Axios-based API modules (*.api.ts)                      │
│  • Each module exports an object with typed methods      │
│  • All requests go through /api/v1/* (BFF proxy)         │
│  • Shared Axios instance with 401 → auto-logout          │
│  • NextAuth config for JWT tokens + auto-refresh         │
├─────────────────────────────────────────────────────────┤
│  DOMAIN LAYER (Pure TypeScript)                          │
│  Entity interfaces, Domain services                      │
│  • Zero React imports — pure types and logic             │
│  • Defines request/response shapes for all API calls     │
│  • RbacDomainService: permission checking logic          │
├─────────────────────────────────────────────────────────┤
│  SHARED LAYER                                            │
│  Zustand stores, constants, utilities                    │
│  • UI state (sidebar, modals), not server state          │
│  • Server state is managed by TanStack Query             │
└─────────────────────────────────────────────────────────┘
```

### 5.3 BFF Proxy Pattern

The frontend **never** makes direct API calls to the NestJS backend. All API traffic flows through the Next.js BFF (Backend For Frontend) proxy:

```
Browser (React)  ──HTTP──>  Next.js API Route (/api/v1/*)  ──HTTP──>  NestJS Backend (port 4000)
                            │
                            ├── Reads NextAuth session
                            ├── Injects Authorization: Bearer <token>
                            ├── Normalizes paginated responses
                            └── Returns to browser
```

**Why BFF?**
- JWT access tokens never reach the browser's JavaScript
- Backend URL is never exposed to the client
- Centralized response normalization
- Same-origin API calls (no CORS issues in browser)

### 5.4 Authentication & RBAC

**NextAuth v5** handles authentication:
- **Login:** Credentials provider → calls NestJS `/auth/login`
- **Session:** JWT strategy, 7-day max age, auto-refresh at 14 min
- **Middleware:** All routes except `/login`, `/api`, static assets require session

**Frontend RBAC:**

```tsx
// In any component — check permissions
import { useAuth } from '@/presentation/hooks/useAuth';

const { hasPermission, isSuperAdmin } = useAuth();
if (hasPermission('warehouse:create')) { /* show create button */ }

// Declarative permission gate
import { PermissionGate } from '@/presentation/guards/PermissionGate';

<PermissionGate permission="warehouse:create">
  <Button>Create Warehouse</Button>
</PermissionGate>

<PermissionGate permissions={["warehouse:read", "warehouse:update"]} requireAll>
  <EditForm />
</PermissionGate>
```

### 5.5 Key Patterns & Components

#### CrudPage Component

The `CrudPage<T>` generic component is used across most CRUD pages. It provides:
- Stat cards at the top
- Search input with debounce
- Paginated data table with sortable columns
- Row action dropdown (View, Edit, Delete)
- Create button (permission-gated)
- Delete confirmation dialog
- Slot for a custom form dialog

**Usage pattern in most pages:**
```tsx
<CrudPage<WarehouseResponse>
  title="Warehouses"
  queryKey="warehouses"
  fetchFn={(params) => warehousesApi.getAll(params)}
  deleteFn={(id) => warehousesApi.delete(id)}
  columns={[...]}
  createPermission="warehouse:create"
  editPermission="warehouse:update"
  deletePermission="warehouse:delete"
  renderFormDialog={(item, onClose) => (
    <WarehouseFormDialog warehouse={item} onClose={onClose} />
  )}
/>
```

#### Infrastructure API Module Pattern

Each API module is an object with typed methods:
```typescript
// infrastructure/<module>/api/<module>.api.ts
import api from "../../rbac/api/api-client";
import { WarehouseResponse, CreateWarehouseRequest } from "@/domain/warehouse/entities";
import { PaginatedResponse, ApiResponse } from "@/domain/shared/entities";

export const warehousesApi = {
  getAll: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<WarehouseResponse>>("/warehouses", { params }),

  getById: (id: string) =>
    api.get<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`),

  create: (data: CreateWarehouseRequest) =>
    api.post<ApiResponse<WarehouseResponse>>("/warehouses", data),

  update: (id: string, data: Partial<CreateWarehouseRequest>) =>
    api.put<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`, data),

  delete: (id: string) =>
    api.delete(`/warehouses/${id}`),

  lookup: (kebeleId?: string) =>
    api.get<ApiResponse<{ id: string; name: string; code: string }[]>>(
      "/warehouses/lookup", { params: kebeleId ? { kebeleId } : {} }
    ),
};
```

### 5.6 State Management

| Concern | Tool | Where |
|---------|------|-------|
| Server data (API) | TanStack Query | `useQuery` / `useMutation` in page components |
| Authentication | NextAuth v5 | Session provider, `useAuth()` hook |
| Sidebar state | Zustand | `useSidebarStore` (collapsed/expanded, active section) |
| Modal state | Zustand | `useModalStore` (open/close by ID) |
| Form state | Formik | Form dialogs |
| Validation | Zod | Schema validation in form dialogs |

**Rule:** Use TanStack Query for any data from the API. Use Zustand only for UI state that doesn't come from the server.

---

### 5.7 Step-by-Step: Adding a New Frontend Module

> **Example:** Adding a `Warehouse` module (matching the backend module from Section 4.8).

#### Step 1: Domain Layer — Entity Types

**`src/domain/warehouse/entities/index.ts`**
```typescript
export interface WarehouseResponse {
  id: string;
  name: string;
  code: string;
  location: string | null;
  capacity: number;
  isActive: boolean;
  kebele?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface CreateWarehouseRequest {
  name: string;
  code: string;
  location?: string;
  capacity?: number;
  isActive?: boolean;
  kebeleId: string;
}

export interface UpdateWarehouseRequest {
  name?: string;
  code?: string;
  location?: string;
  capacity?: number;
  isActive?: boolean;
  kebeleId?: string;
}
```

#### Step 2: Infrastructure Layer — API Client

**`src/infrastructure/warehouse/api/warehouse.api.ts`**
```typescript
import api from "../../rbac/api/api-client";
import type {
  WarehouseResponse,
  CreateWarehouseRequest,
  UpdateWarehouseRequest,
} from "@/domain/warehouse/entities";
import type { PaginatedResponse, ApiResponse } from "@/domain/shared/entities";

export const warehousesApi = {
  getAll: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<WarehouseResponse>>("/warehouses", { params }),

  getById: (id: string) =>
    api.get<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`),

  create: (data: CreateWarehouseRequest) =>
    api.post<ApiResponse<WarehouseResponse>>("/warehouses", data),

  update: (id: string, data: UpdateWarehouseRequest) =>
    api.put<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`, data),

  delete: (id: string) => api.delete(`/warehouses/${id}`),

  lookup: (kebeleId?: string) =>
    api.get<ApiResponse<{ id: string; name: string; code: string }[]>>(
      "/warehouses/lookup",
      { params: kebeleId ? { kebeleId } : {} }
    ),
};
```

**`src/infrastructure/warehouse/api/index.ts`**
```typescript
export * from "./warehouse.api";
```

**`src/infrastructure/warehouse/index.ts`**
```typescript
export * from "./api";
```

#### Step 3: Presentation — Form Dialog

**`src/presentation/components/warehouse/warehouse-form-dialog.tsx`**
```tsx
"use client";

import { useFormik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { warehousesApi } from "@/infrastructure/warehouse";
import type { WarehouseResponse } from "@/domain/warehouse/entities";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/presentation/components/ui/dialog";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";

interface Props {
  warehouse?: WarehouseResponse | null;
  open: boolean;
  onClose: () => void;
}

export function WarehouseFormDialog({ warehouse, open, onClose }: Props) {
  const queryClient = useQueryClient();
  const isEdit = !!warehouse;

  const mutation = useMutation({
    mutationFn: (values: any) =>
      isEdit
        ? warehousesApi.update(warehouse!.id, values)
        : warehousesApi.create(values),
    onSuccess: () => {
      toast.success(isEdit ? "Warehouse updated" : "Warehouse created");
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Operation failed");
    },
  });

  const formik = useFormik({
    initialValues: {
      name: warehouse?.name || "",
      code: warehouse?.code || "",
      location: warehouse?.location || "",
      capacity: warehouse?.capacity || 0,
      kebeleId: warehouse?.kebele?.id || "",
    },
    onSubmit: (values) => mutation.mutate(values),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit" : "Create"} Warehouse</DialogTitle>
        </DialogHeader>
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input name="name" value={formik.values.name}
                   onChange={formik.handleChange} required />
          </div>
          <div>
            <Label>Code</Label>
            <Input name="code" value={formik.values.code}
                   onChange={formik.handleChange} required />
          </div>
          {/* Add kebele selector, location, capacity fields */}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

#### Step 4: Presentation — Page

**`src/app/(authenticated)/warehouses/page.tsx`**
```tsx
"use client";

import { CrudPage } from "@/presentation/components/shared/CrudPage";
import { warehousesApi } from "@/infrastructure/warehouse";
import { WarehouseFormDialog } from "@/presentation/components/warehouse/warehouse-form-dialog";
import type { WarehouseResponse } from "@/domain/warehouse/entities";
import { StatusBadge } from "@/presentation/components/shared/StatusBadge";

export default function WarehousesPage() {
  return (
    <CrudPage<WarehouseResponse>
      title="Warehouses"
      queryKey="warehouses"
      fetchFn={(params) => warehousesApi.getAll(params).then((r) => r.data)}
      deleteFn={(id) => warehousesApi.delete(id)}
      columns={[
        { key: "name", label: "Name", sortable: true },
        { key: "code", label: "Code", sortable: true },
        { key: "location", label: "Location" },
        { key: "capacity", label: "Capacity (Qt)", render: (v) => v.capacity.toFixed(1) },
        {
          key: "kebele",
          label: "Kebele",
          render: (v) => v.kebele?.name || "—",
        },
        {
          key: "isActive",
          label: "Status",
          render: (v) => <StatusBadge isActive={v.isActive} />,
        },
      ]}
      createPermission="warehouse:create"
      editPermission="warehouse:update"
      deletePermission="warehouse:delete"
      renderFormDialog={(item, onClose) => (
        <WarehouseFormDialog warehouse={item} open onClose={onClose} />
      )}
    />
  );
}
```

#### Step 5: Add Navigation Entry

In `src/presentation/components/layout/AppSidebar.tsx`, add the warehouse link to the appropriate navigation category:

```typescript
// Inside the navigation items array
{
  label: "Warehouses",
  href: "/warehouses",
  icon: WarehouseIcon,
  permission: "warehouse:read",
},
```

The sidebar automatically hides items the user doesn't have permission for.

#### Frontend Module Checklist

```
✅ domain/warehouse/entities/index.ts      — Request/Response types
✅ infrastructure/warehouse/api/            — API client module
✅ presentation/components/warehouse/       — Form dialog
✅ app/(authenticated)/warehouses/page.tsx  — Page component
✅ AppSidebar navigation entry              — Sidebar link
```

---

## 6. Adding a Complete Feature End-to-End

Here is the full sequence when adding a brand-new feature:

### Order of Implementation

```
1. BACKEND: Prisma Schema
   └── Define model → run migration → generate client

2. BACKEND: Domain Layer
   ├── entities/    → Entity + Response interfaces
   └── repositories/ → Repository interface

3. BACKEND: Shared
   └── constants/   → DI token Symbols

4. BACKEND: Application Layer
   ├── dto/         → Zod validation schemas
   └── use-cases/   → CRUD use case classes

5. BACKEND: Infrastructure Layer
   ├── entities/    → ORM mapper class
   └── repositories/ → Prisma repository implementation

6. BACKEND: Presentation Layer
   ├── controllers/ → HTTP controller
   ├── providers/   → DI bindings (token → implementation)
   └── module.ts    → NestJS module

7. BACKEND: Registration
   ├── app.module.ts → Import new module
   └── seeds/       → Add permissions

8. FRONTEND: Domain Layer
   └── entities/    → TypeScript interfaces

9. FRONTEND: Infrastructure Layer
   └── api/         → Axios API client module

10. FRONTEND: Presentation Layer
    ├── components/ → Form dialog
    └── page.tsx    → CrudPage or custom page

11. FRONTEND: Navigation
    └── AppSidebar  → Add nav entry with permission
```

### File Count Per Module

| Layer | Backend Files | Frontend Files |
|-------|--------------|----------------|
| Domain | 2-4 (entities + repo interfaces) | 1 (entities) |
| Application | 2-3 (dto + use cases) | — |
| Infrastructure | 2-4 (mapper + repo impl) | 1-2 (API client) |
| Presentation | 3-4 (controller + module + providers) | 2-3 (page + form dialog) |
| Shared/Config | 1-2 (tokens + seeds) | 0-1 (sidebar entry) |
| **Total** | **~12-15 files** | **~4-6 files** |

---

## 7. Environment Variables

### Backend (`.env`)

| Variable | Example | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/fms` | PostgreSQL connection |
| `PORT` | `4000` | Server port |
| `API_PREFIX` | `api/v1` | API route prefix |
| `JWT_SECRET` | `your-secret-key` | JWT signing secret |
| `JWT_EXPIRATION` | `15m` | Access token TTL |
| `FRONTEND_URL` | `http://localhost:3016` | CORS allowed origin |
| `SUPER_ADMIN_ROLE` | `super_admin` | Role name that bypasses all checks |
| `SYSTEM_ROLES` | `super_admin,admin` | Non-deletable roles |
| `THROTTLE_TTL` | `60000` | Rate limit window (ms) |
| `THROTTLE_LIMIT` | `100` | Max requests per window |

### Frontend (`.env.local`)

| Variable | Example | Description |
|----------|---------|-------------|
| `BACKEND_URL` | `http://localhost:4000/api/v1` | NestJS backend URL |
| `NEXTAUTH_URL` | `http://localhost:3016` | NextAuth base URL |
| `NEXTAUTH_SECRET` | `your-nextauth-secret` | NextAuth encryption secret |
| `AUTH_SECRET` | `your-auth-secret` | NextAuth v5 secret |

---

## 8. Database Migrations

### Creating a Migration
```bash
cd fms-backend
npx prisma migrate dev --name describe_your_change
```

### Applying Migrations (production)
```bash
npx prisma migrate deploy
```

### Resetting Database (development only)
```bash
npx prisma migrate reset --force
# Then re-seed:
npx ts-node prisma/seeds/seed.ts
```

### Viewing Data
```bash
npx prisma studio  # Opens GUI at localhost:5555
```

### Migration Best Practices
- One migration per logical change
- Name migrations descriptively: `add_warehouse`, `add_farmer_phone_field`
- Always add `@@index` for foreign keys and `deletedAt`
- Every model needs: `id`, `createdAt`, `updatedAt`, `deletedAt`, `createdBy`, `updatedBy`
- Use `@@map("table_name")` for snake_case table names
- Use `@map("column_name")` for snake_case column names

---

## 9. Coding Conventions

### Backend

| Convention | Rule |
|-----------|------|
| **File naming** | `kebab-case.ts` (e.g., `warehouse.controller.ts`) |
| **Class naming** | `PascalCase` (e.g., `WarehouseController`) |
| **Interface naming** | `I` prefix for repository interfaces (e.g., `IWarehouseRepository`) |
| **DI tokens** | `Symbol('InterfaceName')` in `*_TOKENS` objects |
| **Validation** | Zod schemas (not class-validator decorators) |
| **Error handling** | Throw NestJS HTTP exceptions (`NotFoundException`, `BadRequestException`) |
| **Soft delete** | Never use `DELETE FROM`. Always set `deletedAt` |
| **Audit logging** | Every create/update/delete must log to AuditRepository |
| **Permission format** | `module:action` (e.g., `warehouse:create`) |

### Frontend

| Convention | Rule |
|-----------|------|
| **File naming** | `kebab-case.tsx` for components, `camelCase.ts` for utilities |
| **Component naming** | `PascalCase` (e.g., `WarehouseFormDialog`) |
| **API modules** | Export an object with methods (e.g., `warehousesApi.getAll(...)`) |
| **State** | TanStack Query for server state, Zustand for UI state |
| **Permissions** | Use `<PermissionGate>` or `useAuth().hasPermission()` |
| **Styling** | Tailwind CSS utility classes, `cn()` for conditional classes |
| **Forms** | Formik + Zod validation |
| **Notifications** | `toast.success()` / `toast.error()` from Sonner |
| **Path alias** | `@/*` maps to `src/*` |

---

## 10. Common Patterns Reference

### Backend: Standard Repository Method

```typescript
async findAll(query: any) {
  const where: any = { ...this.prisma.softDeleteFilter() };
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { code: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  // Add more filters as needed
  const skip = PaginationUtil.calculateSkip(query.page, query.limit);
  const [items, total] = await Promise.all([
    this.prisma.model.findMany({ where, orderBy, skip, take: query.limit, include }),
    this.prisma.model.count({ where }),
  ]);
  return { items, total };
}
```

### Backend: Standard Use Case

```typescript
@Injectable()
export class CreateEntityUseCase {
  constructor(
    @Inject(TOKENS.ENTITY_REPOSITORY) private readonly repo: IEntityRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY) private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(data: CreateDto, userId: string) {
    const entity = await this.repo.create(data, userId);
    await this.auditRepo.create({
      action: 'ENTITY_CREATED', entity: 'Entity', entityId: entity.id,
      userId, newValues: data,
    });
    return EntityMapper.toResponseDto(entity);
  }
}
```

### Backend: Standard Controller Method

```typescript
@Post()
@Permissions('module:create')
create(
  @Body(new ZodValidationPipe(CreateSchema)) dto: CreateDto,
  @CurrentUser() user: ICurrentUser,
) {
  return this.createUseCase.execute(dto, user.id);
}
```

### Frontend: Standard CrudPage

```tsx
<CrudPage<EntityResponse>
  title="Entities"
  queryKey="entities"
  fetchFn={(params) => entitiesApi.getAll(params).then(r => r.data)}
  deleteFn={(id) => entitiesApi.delete(id)}
  columns={[
    { key: "name", label: "Name", sortable: true },
    { key: "isActive", label: "Status", render: (v) => <StatusBadge isActive={v.isActive} /> },
  ]}
  createPermission="module:create"
  editPermission="module:update"
  deletePermission="module:delete"
  renderFormDialog={(item, onClose) => (
    <EntityFormDialog entity={item} open onClose={onClose} />
  )}
/>
```

### Frontend: Standard API Module

```typescript
export const entitiesApi = {
  getAll: (params?) => api.get<PaginatedResponse<EntityResponse>>("/entities", { params }),
  getById: (id) => api.get<ApiResponse<EntityResponse>>(`/entities/${id}`),
  create: (data) => api.post<ApiResponse<EntityResponse>>("/entities", data),
  update: (id, data) => api.put<ApiResponse<EntityResponse>>(`/entities/${id}`, data),
  delete: (id) => api.delete(`/entities/${id}`),
  lookup: () => api.get<ApiResponse<LookupItem[]>>("/entities/lookup"),
};
```

### Frontend: Standard Form Dialog

```tsx
const mutation = useMutation({
  mutationFn: (values) => isEdit ? api.update(id, values) : api.create(values),
  onSuccess: () => {
    toast.success(isEdit ? "Updated" : "Created");
    queryClient.invalidateQueries({ queryKey: ["entities"] });
    onClose();
  },
  onError: (err) => toast.error(err?.response?.data?.message || "Failed"),
});
```

---

## Quick Reference Card

| Task | Backend Location | Frontend Location |
|------|-----------------|-------------------|
| Add entity type | `domain/<mod>/entities/` | `domain/<mod>/entities/` |
| Add DB model | `prisma/schema.prisma` | — |
| Add validation | `application/<mod>/dto/` | Zod in form dialog |
| Add business logic | `application/<mod>/use-cases/` | — |
| Add DB queries | `infrastructure/<mod>/database/repositories/` | — |
| Add API endpoint | `presentation/<mod>/controllers/` | — |
| Add API client | — | `infrastructure/<mod>/api/` |
| Add UI page | — | `app/(authenticated)/<route>/page.tsx` |
| Add form | — | `presentation/components/<mod>/` |
| Add permission | `seeds/seed.ts` + `shared/constants/` | `AppSidebar` + `PermissionGate` |
| Add navigation | — | `presentation/components/layout/AppSidebar.tsx` |

---

*Last updated: March 2026*
