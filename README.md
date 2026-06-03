# WebCoSoYTe — Website xác định vị trí cơ sở y tế

**Sinh viên:** Lưu Thị Ngọc Trang · DX24TT5 · GVHD: Lê Phong Dũ  
**GitHub:** [trang9711403-gif/WebCoSoYTe](https://github.com/trang9711403-gif/WebCoSoYTe)

**Đề tài:** Xác định vị trí các cơ sở dịch vụ y tế bằng bản đồ OSM + Mapillary + ảnh thực địa

## Cấu trúc dự án

```
webcosoyte/
├── backend/     # Node.js + Express + Prisma + PostGIS
├── frontend/    # React + Vite + Leaflet + MapillaryJS
├── docs/        # Sơ đồ ERD, phân rã chức năng, tài liệu đồ án
└── README.md
```

## Tech stack

| Tầng | Công nghệ |
|------|-----------|
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL 16 + PostGIS 3 |
| Auth | JWT (access 30 phút + refresh 30 ngày) |
| Bản đồ | OpenStreetMap + Leaflet |
| Street-level | MapillaryJS v4 + Graph API (proxy backend) |
| Xác minh vị trí | Mapillary + ảnh thực địa + GPS + PostGIS |
| Geocoding | Nominatim (proxy + cache) |

## Chạy Backend

```bash
cd backend
npm install
npx prisma migrate deploy
# Apply PostGIS (Windows):
# psql -U postgres -d webcosoyte -f prisma/migrations/postgis_setup.sql
npm run prisma:seed
npm run dev
```

API: `http://localhost:3001/api/v1`

## Chạy Frontend

```bash
cd frontend
npm install
cp .env.example .env   # điền Mapillary token
npm run dev
```

Frontend: `http://localhost:5173`

## Cấu hình Mapillary

### Frontend (`frontend/.env`)

```env
VITE_MAPILLARY_ACCESS_TOKEN=MLY|client_id|access_token
VITE_MAPILLARY_CLIENT_ID=your_client_id
VITE_MAPILLARY_AUTH_URL=https://www.mapillary.com/connect?client_id=your_client_id
```

Token dùng cho MapillaryJS viewer (hiển thị panorama 360°).

### Backend (`backend/.env`)

```env
MAPILLARY_ACCESS_TOKEN=MLY|client_id|access_token
MAPILLARY_CLIENT_SECRET=your_client_secret
MAPILLARY_SEARCH_RADIUS_M=50
```

Backend proxy `GET /api/v1/mapillary/nearest?lat=&lng=` — frontend gọi proxy thay vì Graph API trực tiếp. Kết quả được cache trên bảng `facilities` (`mapillary_has_coverage`, `mapillary_image_id`, …).

Đăng ký app tại [Mapillary Developer](https://www.mapillary.com/developer) (quyền READ).

> **Bảo mật:** Không commit `.env`. Token lộ trên chat/git → tạo lại trên Mapillary Dashboard.

## Kiểm tra Mapillary

1. Mở http://localhost:5173/search → chọn cơ sở đã duyệt có tọa độ
2. Tab **Mapillary** trên trang chi tiết
3. Trang `/map` → chọn marker → **Xem Mapillary**
4. Reviewer: `/reviewer/queue` → tab Mapillary + checklist `mapillaryMatch`

**Manual test BV Vĩnh Long:** Tọa độ ~10.2539, 105.9722 (301 Trần Phú) — kiểm tra coverage Mapillary trong bán kính 200m.

### Tài khoản demo

| Email | Role | Password |
|-------|------|----------|
| admin@webcosoyte.vn | Admin | Password123! |
| manager@webcosoyte.vn | Manager | Password123! |
| staff@webcosoyte.vn | Staff | Password123! |
| reviewer@webcosoyte.vn | Reviewer | Password123! |

### Test

```bash
# Backend
cd backend && npm test

# Frontend unit + build
cd frontend && npm test && npm run build

# E2E (cần backend + frontend đang chạy)
cd frontend && npm run test:e2e
```

## Ba lớp xác minh vị trí

1. **OSM + marker** — vị trí địa lý trên Leaflet
2. **Mapillary** — tham chiếu cảnh quan đường phố (cộng đồng)
3. **Ảnh thực địa** — xác minh chính thức (biển hiệu, mặt tiền cơ sở)
