# FamiFund 💸 - Web App Keuangan Keluarga

Aplikasi pencatatan dan monitoring anggaran keuangan keluarga terpadu yang modern, aman, responsif, dan mudah di-deploy. 

FamiFund dibangun menggunakan **Next.js App Router (API-only)** di bagian backend, **React + Vite** di bagian frontend dengan desain glassmorphism bertema gelap premium, serta database berbasis file JSON yang ringan dan portabel (mendukung ekspor/impor CSV).

---

## ✨ Fitur Utama

- **🔐 Login & Registrasi Keluarga**: Mendukung multi-user. Anggota keluarga dapat bergabung menggunakan kode keluarga unik yang digenerate sistem.
- **💸 Pencatatan Transaksi**: CRUD Pemasukan & Pengeluaran dengan pencatatan nama anggota keluarga yang melakukan transaksi.
- **📊 Ringkasan Visual Premium**: Dashboard interaktif yang menampilkan area chart tren harian, pie chart distribusi kategori, dan kartu metrik keuangan.
- **🎯 Monitoring Anggaran**: Mengatur batas maksimum budget bulanan per kategori dan memantau status realisasi real-time lengkap dengan alarm jika melampaui batas anggaran.
- **🏷️ Kategori Kustom**: Menambahkan kategori kustom lengkap dengan pilihan ikon dan warna harmoni yang elegan.
- **📥 Ekspor & Impor CSV**: Konfigurasi database instan melalui fitur unggah file CSV atau unduh cadangan laporan data keuangan bulanan.
- **📱 Desain Responsif**: Antarmuka responsif ramah seluler untuk akses mudah di smartphone anggota keluarga.

---

## 🛠️ Tech Stack

- **Backend**: Next.js 14 (API route handlers), JWT (jsonwebtoken), password hashing (bcryptjs)
- **Frontend**: React.js 18, Vite, Zustand (State Management), Recharts (Visual Charts)
- **Database**: File-based JSON (disimpan secara persistent di container volume)
- **DevOps**: Docker, Docker Compose, Kubernetes (k3d manifests & deployment scripts)

---

## 🚀 Cara Menjalankan Aplikasi

### 1. Mode Development Lokal (Tanpa Docker)

Pastikan Node.js 18+ sudah terinstall.

**Langkah A: Menjalankan Backend**
```bash
cd backend
npm install
npm run dev
# Backend akan berjalan di http://localhost:3001
```

**Langkah B: Menjalankan Frontend**
```bash
cd frontend
npm install
npm run dev
# Frontend akan berjalan di http://localhost:5173
```
Buka browser dan buka `http://localhost:5173` 🚀.

---

### 2. Mode Docker Compose (Instan & Mandiri)

Gunakan perintah satu baris berikut untuk membuild dan menjalankan seluruh container (frontend & backend) secara otomatis:

```bash
docker compose up --build
```
Aplikasi frontend dapat diakses di `http://localhost:3000` dan backend berjalan di `http://localhost:3001`. Data database disimpan secara persistent di volume Docker `backend_data`.

---

### 3. Deploy di Local Kubernetes (k3d)

Aplikasi telah dilengkapi manifes Kubernetes lengkap dan script otomatisasi deploy di cluster k3d lokal laptop Anda.

**Langkah 1: Setup Cluster k3d**
Jalankan script berikut untuk membuat cluster k3d baru dengan port load balancer Ingress 80 terpetakan ke host:
```bash
chmod +x scripts/*.sh
./scripts/setup-k3d.sh
```

**Langkah 2: Build & Deploy**
Jalankan script berikut untuk membuild Docker image lokal, mengimpornya ke dalam cluster k3d, dan mendeploy semua pod/service/ingress:
```bash
./scripts/deploy-k3d.sh
```

**Langkah 3: Pemetaan Domain**
Daftarkan domain lokal aplikasi Anda ke file `/etc/hosts` dengan menjalankan:
```bash
echo "127.0.0.1 finance.local" | sudo tee -a /etc/hosts
```
Buka browser dan kunjungi: **`http://finance.local`** 🎉.

---

### 4. Push Kode ke GitHub

Untuk membuat repositori publik baru di akun GitHub Anda dan mem-push seluruh kode ini menggunakan `gh` CLI yang sudah login di komputer Anda, jalankan:

```bash
./scripts/push-github.sh
```

---

## 🌟 Lisensi & Kontribusi

Dibuat secara khusus untuk mengelola keuangan rumah tangga yang harmonis. Jangan ragu untuk menduplikasi dan memodifikasi!
