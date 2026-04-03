# Deploy frontend lên Cloudflare Pages

## 1) Thiết lập project trên Cloudflare

- Framework preset: `Vite`
- Build command: `npm run cf:build`
- Build output directory: `dist`
- Root directory: `frontend`

## 2) Cấu hình biến môi trường trên Cloudflare Pages

- `VITE_API_BASE_URL`: URL backend public, ví dụ `https://api.your-domain.com`

## 3) Cấu hình routing SPA

- File `public/_redirects` đã được thêm với rule:
  - `/* /index.html 200`

Rule này đảm bảo truy cập trực tiếp các route như `/discipline/journey-90` vẫn render đúng trên Pages.

## 4) Deploy bằng CLI (tuỳ chọn)

- Build: `npm run cf:build`
- Deploy: `npm run cf:deploy`

Khi chạy deploy CLI lần đầu, dùng đúng project Pages đã tạo trên Cloudflare.

## 5) Backend NestJS

- Backend hiện chạy theo mô hình Node server, không chạy trực tiếp trên Cloudflare Pages.
- Sau khi deploy frontend, cấu hình CORS backend qua biến `FE_ORIGIN` để chứa domain Cloudflare Pages.
