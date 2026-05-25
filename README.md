# NusaStore Ecosystem v2.0

## Marketplace Top Up Game Ultra Premium

NusaStore adalah webapp marketplace top up game terbesar dengan desain fintech premium (GoPay x Dana x BRI). Support Roblox, Free Fire, Mobile Legends, dan Voucher.

### Fitur Utama

#### Frontend
- **Desain Ultra Premium**: Konsep warna GoPay (biru #00A9E0) + Dana (teal) + BRI (orange #F37021)
- **Responsive**: Optimized untuk Android, iOS, PC, Laptop
- **PWA Ready**: Installable, offline cache, splash screen
- **Real Login System**: JWT authentication, bcrypt hashing
- **QRIS Payment**: QRIS dari gambar upload (bisa diganti di codingan)
- **Download QRIS**: Tombol download QRIS di halaman payment
- **Invoice Download**: Download invoice dalam format HTML
- **Admin Panel**: Dashboard analytics, verifikasi pembayaran, kelola produk
- **Real-time Updates**: Polling status pembayaran otomatis
- **Cart System**: Add to cart, checkout, coupon system
- **Review System**: Rating, komentar, verified badge
- **Notification System**: Toast notifications, notification center
- **Search System**: Realtime search dengan filter dan sort
- **Animation**: Framer Motion, smooth transitions

#### Backend
- **Node.js + Express**: REST API
- **MongoDB**: Database dengan Mongoose ODM
- **JWT Authentication**: Secure token-based auth
- **Bcrypt Hashing**: Password encryption
- **Multer**: File upload system
- **Rate Limiting**: Anti brute force
- **Input Validation**: express-validator
- **Security**: Helmet, CORS, XSS protection

### Struktur Folder

```
nusastore-ecosystem/
├── backend/
│   ├── config/         # Database config
│   ├── controllers/    # Business logic
│   ├── middleware/     # Auth, upload, validator
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── services/       # Helper services
│   ├── database/       # Seed data
│   ├── uploads/        # File uploads
│   ├── utils/          # Utilities
│   ├── server.js       # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── layouts/    # Page layouts
│   │   ├── pages/      # Page components
│   │   ├── stores/     # Zustand stores
│   │   ├── services/   # API services
│   │   ├── utils/      # Helper functions
│   │   ├── styles/     # Global CSS
│   │   ├── App.jsx     # Main app
│   │   └── main.jsx    # Entry point
│   ├── public/         # Static assets
│   ├── assets/         # Images, icons
│   ├── index.html      # HTML template
│   └── package.json
└── README.md
```

### Cara Install & Run

#### Backend
```bash
cd backend
npm install
# Setup MongoDB (local atau Atlas)
npm run seed    # Seed database dengan data awal
npm run dev     # Development mode
npm start       # Production mode
```

#### Frontend
```bash
cd frontend
npm install
npm run dev     # Development server
npm run build   # Build for production
```

### Akun Default

**Owner Account:**
- Email: `FATAH@OWNER.COM`
- Password: `FATAH377@`

### Payment Flow
1. User login (opsional untuk browse, wajib untuk checkout)
2. Pilih produk → Masukkan data game → Add to cart
3. Checkout → Pilih metode pembayaran (QRIS/Transfer/E-Wallet)
4. Redirect ke halaman QRIS → Scan & Bayar
5. **TIDAK ADA tombol "Saya Sudah Bayar"** - Owner verify via admin panel
6. Owner login ke `/admin/verify` → Terima/Tolak pembayaran
7. Status auto update → User dapat notifikasi

### QRIS
- QRIS image ada di: `frontend/assets/images/qris-payment.jpg`
- Bisa diganti dengan QRIS Anda sendiri
- Support download QRIS

### Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Zustand, Axios
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt
- **Styling**: Tailwind CSS dengan custom design system
- **Animation**: Framer Motion + CSS animations

### License
© 2026 NusaStore. Owned by FATAH@OWNER.COM
