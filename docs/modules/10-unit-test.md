# 🧩 MODULE 10 — UNIT TESTING SETUP (VITEST)

### 🎯 Goal

- Menyiapkan Vitest sebagai test runner.
- Menulis 2 unit test nyata untuk membuktikan logic FIFO dan pengurangan stok.
- Tes berjalan tanpa perlu koneksi DB (mock repository).

---

## 📁 Files Involved

```
src/
├── usecases/autoPlanning.usecase.ts
├── services/stock.service.ts
├── repositories/__mocks__/product.repository.mock.ts
├── tests/
│   ├── autoPlanning.usecase.test.ts
│   └── stock.service.test.ts
vitest.config.ts
```

---

## ⚙️ Step 1 — Install Dependencies

```bash
pnpm add -D vitest @types/jest tsx
```

---

## ⚙️ Step 2 — Buat File Konfigurasi

File: `vitest.config.ts`

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
  },
});
```

Tambahkan ke `package.json`:

```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest watch"
}
```

---

## 🧠 Step 3 — Test #1: Auto Planning Usecase

File: `src/tests/autoPlanning.usecase.test.ts`

> Fokus: memastikan FIFO logic dari modul auto planning berjalan benar.

```ts
import { describe, it, expect } from "vitest";
import { autoPlanLocation } from "@/usecases/autoPlanning.usecase";

describe("autoPlanLocation", () => {
  it("should return the first available location", () => {
    const used = ["A1", "A2"];
    const next = autoPlanLocation(used);
    expect(next).toBe("B1");
  });

  it("should return null when all locations are full", () => {
    const used = ["A1", "A2", "B1", "B2"];
    const next = autoPlanLocation(used);
    expect(next).toBeNull();
  });

  it("should prioritize in FIFO order", () => {
    const used = ["A1"];
    const next = autoPlanLocation(used);
    expect(next).toBe("A2");
  });
});
```

Output yang diharapkan:

```
✓ autoPlanLocation › should return the first available location
✓ autoPlanLocation › should return null when all locations are full
✓ autoPlanLocation › should prioritize in FIFO order
```

---

## ⚙️ Step 4 — Mock Repository

Kita buat mock repository agar `stock.service` bisa dites tanpa DB.

File: `src/repositories/__mocks__/product.repository.mock.ts`

```ts
export const mockProducts = [
  { id: 1, quantity: 10, expiredDate: new Date("2099-01-01"), locationId: 100 },
  { id: 2, quantity: 5, expiredDate: new Date("2099-06-01"), locationId: 101 },
];

export const productRepository = {
  findStoredProducts: async () => mockProducts,
  updateQuantity: async (id: number, newQty: number) => {
    const p = mockProducts.find((x) => x.id === id);
    if (p) p.quantity = newQty;
    return p;
  },
};
```

---

## ⚙️ Step 5 — Test #2: Stock Service

File: `src/tests/stock.service.test.ts`

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { stockService } from "@/services/stock.service";
import { productRepository } from "@/repositories/__mocks__/product.repository.mock";

// Mock location repository
const locationRepository = {
  markEmpty: vi.fn().mockResolvedValue(true),
};

// Override import secara manual
vi.mock("@/repositories/product.repository", () => ({ productRepository }));
vi.mock("@/repositories/location.repository", () => ({ locationRepository }));

describe("stockService.takeStock", () => {
  beforeEach(() => {
    // Reset data
    productRepository.findStoredProducts = async () => [
      {
        id: 1,
        quantity: 10,
        expiredDate: new Date("2099-01-01"),
        locationId: 100,
      },
    ];
  });

  it("should reduce stock when taking valid amount", async () => {
    const res = await stockService.takeStock(1, 5);
    expect(res.success).toBe(true);
    expect(res.remaining).toBe(5);
  });

  it("should throw error when amount exceeds quantity", async () => {
    await expect(stockService.takeStock(1, 999)).rejects.toThrow(
      "Not enough stock"
    );
  });

  it("should throw error when product expired", async () => {
    productRepository.findStoredProducts = async () => [
      {
        id: 1,
        quantity: 10,
        expiredDate: new Date("2000-01-01"),
        locationId: 100,
      },
    ];
    await expect(stockService.takeStock(1, 5)).rejects.toThrow(
      "Cannot take expired product"
    );
  });

  it("should mark location empty when stock = 0", async () => {
    const res = await stockService.takeStock(1, 10);
    expect(res.success).toBe(true);
    expect(locationRepository.markEmpty).toHaveBeenCalled();
  });
});
```

Expected output:

```
✓ stockService.takeStock › should reduce stock when taking valid amount
✓ stockService.takeStock › should throw error when amount exceeds quantity
✓ stockService.takeStock › should throw error when product expired
✓ stockService.takeStock › should mark location empty when stock = 0
```

---

## ✅ Step 6 — Jalankan Test

```bash
pnpm test
```

Output ideal:

```
 RUN  v1.6.0 /app
 ✓ src/tests/autoPlanning.usecase.test.ts (3)
 ✓ src/tests/stock.service.test.ts (4)
 Test Files  2 passed (7)
 Assertions  7 passed (7)
 Time        1.3s
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                                    | Status |
| --- | ----------------------------------------------------------- | ------ |
| 1   | Vitest ter-setup dan bisa dijalankan                        | ☐      |
| 2   | Terdapat unit test untuk Auto Planning (FIFO logic)         | ☐      |
| 3   | Terdapat unit test untuk Stock Service (expired & quantity) | ☐      |
| 4   | Test berjalan tanpa DB (mocked repository)                  | ☐      |
| 5   | Output test semua _passed_                                  | ☐      |

---

## ⚙️ Next (Optional Enhancements)

- Tambahkan coverage command:

  ```bash
  pnpm test -- --coverage
  ```

- Integrasikan badge coverage di `README.md`:
  `![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)`
