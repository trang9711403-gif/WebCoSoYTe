# WebCoSoYTe Frontend

React + Vite + TypeScript — giao diện tra cứu bản đồ OSM (Leaflet).

## Phase hiện tại

Scaffold tối thiểu. Backend API đã hoàn thiện tại `../backend`.

## Setup

```bash
npm install
npm run dev
```

## Kế hoạch tích hợp

- **Leaflet** + OpenStreetMap tiles
- Gọi API `http://localhost:3001/api/v1`
- Trang public: tra cứu + bản đồ + ảnh thực địa
- Trang nội bộ theo role: admin, manager, staff, reviewer

## Env (sẽ thêm)

```
VITE_API_URL=http://localhost:3001/api/v1
```
