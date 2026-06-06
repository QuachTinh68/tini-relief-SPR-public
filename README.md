# TiNi Relief — Nền tảng quản lý chiến dịch cứu trợ & thiện nguyện

| Thành phần | Công nghệ |
|---|---|
| Backend | Java 17, Spring Boot 3.5, PostgreSQL, Flyway |
| Frontend | React 19, Vite, React Router, React Query |
| AI | Google Gemini + RAG (pgvector) |

## Cấu trúc

- `cuutro_backend/` — API Spring Boot
- `cuutro_frontend/` — Web React

## Cài đặt nhanh

### 1. Cấu hình bí mật (local, không commit)

```bash
# Backend
cd cuutro_backend/src/main/resources
copy application-local.example.yaml application-local.yaml

# Frontend
cd cuutro_frontend
copy .env.example .env
```

### 2. PostgreSQL

```sql
CREATE DATABASE cuutro;
CREATE USER cuutro_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE cuutro TO cuutro_user;
\c cuutro
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS postgis;
```

### 3. Chạy

```bash
# Backend (port 8080)
cd cuutro_backend && mvnw spring-boot:run

# Frontend (port 5173)
cd cuutro_frontend && npm install && npm run dev
```

### 4. AI RAG (tùy chọn)

Đặt file `.md` vào `cuutro_backend/doc/faq/`, cấu hình `GEMINI_API_KEY`, rồi:

```http
POST /api/admin/ai/ingest/default
```

## File không commit

- `application-local.yaml`, `.env`
- `cuutro_backend/uploads/`
- `cuutro_backend/doc/v*.sql`

Xem `.gitignore` để biết đầy đủ.
