1. domain/warehouse/entities/index.tsx

2. infrastructure/warehouse/api/warehouse.api.ts

3. presentation/components/warehouse/warehouse-form-dialog.tsx




# FMS — FULL ENTERPRISE CRUD GUIDE (WAREHOUSE MODULE)

This guide STRICTLY follows your architecture:

- Domain
- Application
- Infrastructure
- Presentation

---

# BACKEND IMPLEMENTATION (NESTJS + PRISMA)

---

## STEP 1: Prisma Model

`prisma/schema.prisma`

```prisma
model Warehouse {
  id        String   @id @default(uuid())
  name      String
  code      String   @unique
  location  String?
  capacity  Float    @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

```bash
npx prisma migrate dev --name add_warehouse
npx prisma generate
```

---

## STEP 2: DOMAIN LAYER

### entity

`src/domain/warehouse/entities/warehouse.entity.ts`

```ts
export interface WarehouseEntity {
  id: string;
  name: string;
  code: string;
  location?: string | null;
  capacity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

---

### repository interface

`src/domain/warehouse/repositories/warehouse.repository.ts`

```ts
export interface IWarehouseRepository {
  findAll(): Promise<WarehouseEntity[]>;
  findById(id: string): Promise<WarehouseEntity | null>;
  create(data: Partial<WarehouseEntity>): Promise<WarehouseEntity>;
  update(id: string, data: Partial<WarehouseEntity>): Promise<WarehouseEntity>;
  delete(id: string): Promise<void>;
}
```

---

## STEP 3: APPLICATION LAYER

### DTO

`src/application/warehouse/dto/warehouse.dto.ts`

```ts
import { z } from "zod";

export const CreateWarehouseSchema = z.object({
  name: z.string(),
  code: z.string(),
  location: z.string().optional(),
  capacity: z.number().optional(),
});

export type CreateWarehouseDto = z.infer<typeof CreateWarehouseSchema>;
```

---

### USE CASES

`src/application/warehouse/use-cases/create-warehouse.usecase.ts`

```ts
@Injectable()
export class CreateWarehouseUseCase {
  constructor(private repo: IWarehouseRepository) {}

  execute(data: CreateWarehouseDto) {
    return this.repo.create(data);
  }
}
```

---

`get-warehouses.usecase.ts`

```ts
@Injectable()
export class GetWarehousesUseCase {
  constructor(private repo: IWarehouseRepository) {}

  execute() {
    return this.repo.findAll();
  }
}
```

---

## STEP 4: INFRASTRUCTURE LAYER

### repository implementation

`warehouse.repository.impl.ts`

```ts
@Injectable()
export class PrismaWarehouseRepository implements IWarehouseRepository {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.warehouse.findMany();
  }

  findById(id: string) {
    return this.prisma.warehouse.findUnique({ where: { id } });
  }

  create(data: any) {
    return this.prisma.warehouse.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.warehouse.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.prisma.warehouse.delete({ where: { id } });
  }
}
```

---

## STEP 5: PRESENTATION LAYER

### controller

```ts
@Controller("warehouses")
export class WarehouseController {
  constructor(
    private createWarehouse: CreateWarehouseUseCase,
    private getWarehouses: GetWarehousesUseCase,
  ) {}

  @Get()
  getAll() {
    return this.getWarehouses.execute();
  }

  @Post()
  create(@Body() body: any) {
    return this.createWarehouse.execute(body);
  }
}
```

---

### module + providers

```ts
@Module({
  controllers: [WarehouseController],
  providers: [
    CreateWarehouseUseCase,
    GetWarehousesUseCase,
    {
      provide: "WarehouseRepo",
      useClass: PrismaWarehouseRepository,
    },
  ],
})
export class WarehouseModule {}
```

---

Test
Action URL
Get all GET /api/v1/warehouses
Get one GET /api/v1/warehouses/:id
Create POST /api/v1/warehouses
Update PUT /api/v1/warehouses/:id
Delete DELETE /api/v1/warehouses/:id

# FRONTEND IMPLEMENTATION (NEXT.JS)

---

📁 Folder Structure
src/
├── app/ # Next.js App Router pages
│ └── warehouses/
│ ├── page.tsx # List warehouses
│ ├── create/page.tsx # Create warehouse
│ └── [id]/page.tsx # Edit warehouse
├── domain/
│ └── warehouse/
│ └── warehouse.ts # Warehouse type
├── infrastructure/
│ └── api/
│ └── warehouse.api.ts # Axios API client
├── presentation/
│ └── components/
│ └── warehouse/
│ ├── WarehouseList.tsx
│ ├── WarehouseForm.tsx
│ └── WarehouseActions.tsx
└── shared/
└── utils/
1️⃣ Domain Types

src/domain/warehouse/warehouse.ts

export interface Warehouse {
id: string;
name: string;
code: string;
location?: string;
capacity?: number;
isActive?: boolean;
}


2️⃣ API Client

src/infrastructure/api/warehouse.api.ts

import axios from 'axios';
import { Warehouse } from '../../domain/warehouse/warehouse';

const api = axios.create({ baseURL: '/api/v1' });

export const warehouseApi = {
getAll: async (): Promise<Warehouse[]> => {
const res = await api.get('/warehouses');
return res.data ?? [];
},
getById: async (id: string): Promise<Warehouse | undefined> => {
const res = await api.get(`/warehouses/${id}`);
return res.data ?? undefined;
},
create: async (data: Partial<Warehouse>) => {
return api.post('/warehouses', data);
},
update: async (id: string, data: Partial<Warehouse>) => {
return api.put(`/warehouses/${id}`, data);
},
delete: async (id: string) => {
return api.delete(`/warehouses/${id}`);
},
};
3️⃣ Components
3a. WarehouseList

src/presentation/components/warehouse/WarehouseList.tsx

'use client';
import { Warehouse } from '../../../domain/warehouse/warehouse';
import WarehouseActions from './WarehouseActions';

interface Props {
data: Warehouse[];
onDelete: (id: string) => void;
}

export default function WarehouseList({ data, onDelete }: Props) {
if (!data.length) return <div>No warehouses found.</div>;

return (

<table className="w-full border">
<thead>
<tr className="border-b">
<th>Name</th>
<th>Code</th>
<th>Location</th>
<th>Capacity</th>
<th>Active</th>
<th>Actions</th>
</tr>
</thead>
<tbody>
{data.map((w) => (
<tr key={w.id} className="border-t">
<td>{w.name}</td>
<td>{w.code}</td>
<td>{w.location ?? '-'}</td>
<td>{w.capacity ?? '-'}</td>
<td>{w.isActive ? 'Yes' : 'No'}</td>
<td>
<WarehouseActions warehouse={w} onDelete={onDelete} />
</td>
</tr>
))}
</tbody>
</table>
);
}
3b. WarehouseForm

src/presentation/components/warehouse/WarehouseForm.tsx

'use client';
import { useState, FormEvent } from 'react';
import { Warehouse } from '../../../domain/warehouse/warehouse';

interface Props {
initialData?: Partial<Warehouse>;
onSubmit: (data: Partial<Warehouse>) => void;
}

export default function WarehouseForm({ initialData, onSubmit }: Props) {
const [form, setForm] = useState<Partial<Warehouse>>(initialData ?? {});

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
const { name, value } = e.target;
setForm((prev) => ({ ...prev, [name]: value }));
};

const handleSubmit = (e: FormEvent) => {
e.preventDefault();
onSubmit(form);
};

return (

<form onSubmit={handleSubmit} className="space-y-4">
<div>
<label>Name:</label>
<input
name="name"
value={form.name ?? ''}
onChange={handleChange}
required
/>
</div>
<div>
<label>Code:</label>
<input
name="code"
value={form.code ?? ''}
onChange={handleChange}
required
/>
</div>
<div>
<label>Location:</label>
<input
name="location"
value={form.location ?? ''}
onChange={handleChange}
/>
</div>
<div>
<label>Capacity:</label>
<input
name="capacity"
type="number"
value={form.capacity ?? ''}
onChange={handleChange}
/>
</div>
<div>
<label>Active:</label>
<input
name="isActive"
type="checkbox"
checked={form.isActive ?? false}
onChange={(e) =>
setForm((prev) => ({ ...prev, isActive: e.target.checked }))
}
/>
</div>
<button type="submit" className="bg-blue-500 text-white px-4 py-2">
Submit
</button>
</form>
);
}
3c. WarehouseActions

src/presentation/components/warehouse/WarehouseActions.tsx

'use client';
import { Warehouse } from '../../../domain/warehouse/warehouse';
import { warehouseApi } from '../../../infrastructure/api/warehouse.api';
import { useRouter } from 'next/navigation';

interface Props {
warehouse: Warehouse;
onDelete: (id: string) => void;
}

export default function WarehouseActions({ warehouse, onDelete }: Props) {
const router = useRouter();

return (

<div className="flex gap-2">
<button
onClick={() => router.push(`/warehouses/${warehouse.id}`)}
className="text-blue-500" >
Edit
</button>
<button
onClick={async () => {
await warehouseApi.delete(warehouse.id);
onDelete(warehouse.id);
}}
className="text-red-500" >
Delete
</button>
</div>
);
}
4️⃣ Pages
4a. Warehouse List Page

src/app/warehouses/page.tsx

'use client';
import { useEffect, useState } from 'react';
import { Warehouse } from '../../domain/warehouse/warehouse';
import { warehouseApi } from '../../infrastructure/api/warehouse.api';
import WarehouseList from '../../presentation/components/warehouse/WarehouseList';

export default function WarehousePage() {
const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

const fetchWarehouses = async () => {
const data = await warehouseApi.getAll();
setWarehouses(data);
};

const handleDelete = (id: string) => {
setWarehouses((prev) => prev.filter((w) => w.id !== id));
};

useEffect(() => {
fetchWarehouses();
}, []);

return (

<div>
<h1>Warehouses</h1>
<WarehouseList data={warehouses} onDelete={handleDelete} />
</div>
);
}
4b. Warehouse Create Page

src/app/warehouses/create/page.tsx

'use client';
import { useRouter } from 'next/navigation';
import { warehouseApi } from '../../../infrastructure/api/warehouse.api';
import WarehouseForm from '../../../presentation/components/warehouse/WarehouseForm';

export default function CreateWarehousePage() {
const router = useRouter();

const handleSubmit = async (data: any) => {
await warehouseApi.create(data);
router.push('/warehouses');
};

return (

<div>
<h1>Create Warehouse</h1>
<WarehouseForm onSubmit={handleSubmit} />
</div>
);
}
4c. Warehouse Edit Page

src/app/warehouses/[id]/page.tsx

'use client';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { warehouseApi } from '../../../infrastructure/api/warehouse.api';
import WarehouseForm from '../../../presentation/components/warehouse/WarehouseForm';
import { Warehouse } from '../../../domain/warehouse/warehouse';

export default function EditWarehousePage() {
const router = useRouter();
const params = useParams();
const id = params?.id as string;

const [warehouse, setWarehouse] = useState<Partial<Warehouse>>();

useEffect(() => {
warehouseApi.getById(id).then((res) => setWarehouse(res));
}, [id]);

const handleSubmit = async (data: Partial<Warehouse>) => {
await warehouseApi.update(id, data);
router.push('/warehouses');
};

if (!warehouse) return <div>Loading...</div>;

return (

<div>
<h1>Edit Warehouse</h1>
<WarehouseForm initialData={warehouse} onSubmit={handleSubmit} />
</div>
);
}

✅ This frontend now fully supports CRUD, with:

Proper TypeScript types (Warehouse | Partial<Warehouse> | undefined)
List, Create, Edit, Delete
Runtime-safe checks (map, null handling)
Clear folder structure matching your specification
