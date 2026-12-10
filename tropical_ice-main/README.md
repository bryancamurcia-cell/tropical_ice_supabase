# Tropical Ice

Sistema de gestión de productos, ventas, usuarios y roles de una heladería.

## Autenticación con Supabase (MVC)
- `vistas/app/models/` – cliente de Supabase (`supabaseClient.js`) y funciones de auth (`authModel.js`)
- `vistas/app/controllers/` – login/registro (`authController.js`) y protección de páginas (`guardController.js`)
- `vistas/app/views/auth/login.html` – vista de inicio de sesión y registro
- `vistas/index.html`, `productos.html`, `ventas.html`, `usuarios.html`, `roles.html` – páginas protegidas (sin sesión → login)

## Configuración
1. En Supabase crea el proyecto y activa Authentication → Email.
2. Copia `vistas/config/config.example.js` a `vistas/config/config.js`.
3. Pega tu `SUPABASE_URL` y tu publishable key (Project Settings → API).
4. Abre `index.html` (raíz) con Live Server o desde XAMPP (`htdocs`).

`vistas/config/config.js` está en `.gitignore` y no se sube al repositorio.
