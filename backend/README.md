# WebCoSoYTe Backend

REST API cho hệ thống quản lý & xác định vị trí cơ sở y tế.

## Yêu cầu

- Node.js 20+
- PostgreSQL 16 + PostGIS 3
- User: `postgres` / Password: `123456`

## Setup

```bash
npm install
cp .env.example .env   # hoặc dùng .env có sẵn

# Tạo DB (nếu chưa có)
# CREATE DATABASE webcosoyte;
# CREATE EXTENSION postgis;

npx prisma migrate deploy
psql -U postgres -d webcosoyte -f prisma/migrations/postgis_setup.sql
npm run prisma:seed
```

## Scripts

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy dev server port 3001 |
| `npm test` | Chạy 33 tests API + E2E |
| `npm run prisma:seed` | Seed dữ liệu mẫu |

## API Endpoints (base: `/api/v1`)

- `POST /auth/login` — Đăng nhập
- `GET /admin/users` — CRUD user (Admin)
- `GET /catalogs/*` — Danh mục địa bàn, loại cơ sở
- `GET|POST /facilities` — CRUD + workflow cơ sở
- `POST /facilities/:id/submit|review|approve` — Workflow
- `POST /facilities/:id/attachments` — Upload ảnh thực địa
- `GET /public/facilities` — Tra cứu công khai
- `GET /public/facilities/nearby` — Tìm gần (PostGIS)
- `GET /geo/reverse|search` — Nominatim proxy
- `GET /dashboard/{admin|manager|staff|reviewer}` — KPI
- `GET /reports/*.xlsx` — Xuất Excel

## Roles

- **admin** — Toàn quyền
- **manager** — Phạm vi quận/huyện, phê duyệt
- **staff** — Nhập liệu, upload ảnh
- **reviewer** — Xác minh vị trí
- **public** — Tra cứu (không auth)
