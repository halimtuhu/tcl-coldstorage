Berikut urutan **fitur prioritas optimal**:

---

## 🧩 1️⃣ Authentication & Authorization

**Goal:** User bisa login dan diarahkan ke dashboard sesuai role.
**Subfitur:**

- Login page (Next.js form → server action)
- JWT-based session via NextAuth / custom token
- Middleware untuk guard halaman berdasarkan role
  **Reason:** Semua fitur lain tergantung siapa user-nya (role Admin / Manager / Viewer).

---

## 🏠 2️⃣ Warehouse Management (Admin)

**Goal:** Admin bisa CRUD gudang.
**Subfitur:**

- List + Create Warehouse
- Validasi nama gudang unik
  **Reason:** Produk butuh `warehouseId`, jadi warehouse harus jadi base data awal.

---

## 📦 3️⃣ Product Receiving (Manager)

**Goal:** Manager bisa input produk baru tanpa lokasi.
**Subfitur:**

- Form tambah produk (`warehouseId`, `name`, `quantity`, `expiredDate`)
- Simpan ke DB → lokasi = null

---

## 🧮 4️⃣ Auto Planning (System)

**Goal:** Sistem otomatis memilih lokasi kosong.
**Subfitur:**

- FIFO lokasi (`A1, A2, B1, B2`)
- Jangan alokasikan lokasi yang sedang dipakai
- Jalankan logic saat receiving selesai atau via tombol “Auto Plan”

---

## 📦 5️⃣ Put Away (Manager)

**Goal:** Manager konfirmasi produk disimpan (update `location` dan tandai lokasi sebagai terisi).
**Subfitur:**

- Tombol “Put Away” muncul hanya jika `location` belum diisi
- Setelah konfirmasi → update `product.location` dan `warehouse.locations`

---

## 🧾 6️⃣ Ambil Stok (Manager)

**Goal:** Kurangi stok produk.
**Subfitur:**

- Tombol “Ambil”
- Tidak boleh ambil jika expired
- Jika quantity = 0 → kosongkan lokasi (reusable)

---

## 📋 7️⃣ Lihat Stok (Viewer & Manager)

**Goal:** Semua role bisa lihat stok sesuai hak akses.
**Subfitur:**

- Tabel stok per warehouse
- Urutkan berdasarkan `expiredDate`
- Viewer: read-only

---

## 👑 8️⃣ Admin User Management (Optional Bonus)

**Goal:** Admin bisa kelola user (CRUD + assign role).
**Subfitur:**

- List user
- Tambah user dengan role

---

## 🧪 9️⃣ Testing & Bonus

**Goal:** Tambahkan nilai tambah.
**Subfitur:**

- Seeder user default
- Unit test auto-planning
- Dockerfile (optional)
