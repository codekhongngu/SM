# Cloudflare Worker + Neon cho source hiện tại

## Mục tiêu

- Dùng Cloudflare Worker làm API gateway cho frontend.
- Dùng endpoint `/db/ping` để kiểm tra kết nối Neon PostgreSQL trực tiếp từ Worker.
- Backend NestJS hiện tại vẫn chạy Node server, Worker sẽ forward các request `/api/*` về backend.

## 1) Cài đặt

```bash
npm run worker:install
```

## 2) Cấu hình biến môi trường Worker

- Trong Cloudflare Dashboard (Worker `sm-edge-worker`) thêm secret:
  - `DATABASE_URL` = chuỗi Neon PostgreSQL
- Trong `wrangler.toml` sửa:
  - `BACKEND_ORIGIN` = domain backend NestJS public
  - `FRONTEND_ORIGIN` = domain frontend (Cloudflare Pages) để mở root `/` tự redirect về web

## 3) Chạy local

```bash
npm run worker:dev
```

## 4) Deploy

```bash
npm run worker:deploy
```

## 5) Cách gọi từ frontend

- Đặt `VITE_API_BASE_URL` thành URL Worker + `/api`
- Ví dụ:
  - `VITE_API_BASE_URL=https://sm-edge-worker.<subdomain>.workers.dev/api`

## 6) Endpoint tiện ích

- `GET /`: redirect về `FRONTEND_ORIGIN` (nếu đã cấu hình)
- `GET /health`: kiểm tra runtime Worker
- `GET /db/ping`: kiểm tra kết nối Neon trực tiếp
