# Farmabol - Sistema de Control de Inventarios y Ventas

Sistema web desarrollado para **Farmacias Bolivianas Unidas (FARMABOL)**, una cadena con 12 sucursales. Permite gestionar productos, registrar ventas con descuento automático de stock y visualizar un dashboard en tiempo real.

## Stack Tecnológico

- **Backend:** Node.js + Express
- **Base de datos:** SQLite (sql.js)
- **Frontend:** EJS + Bootstrap 5
- **Autenticación:** Sesiones con bcryptjs

## Arquitectura

**Monolítica MVC** — Justificación: Para una empresa con 12 sucursales y un dominio de inventarios/ventas, la arquitectura monolítica ofrece simplicidad de despliegue, menor latencia interna y facilidad de mantenimiento. No se requiere la complejidad de microservicios para este alcance.

## Instalación

```bash
git clone <repo-url>
cd farmabol
npm install
cp .env.example .env
npm run seed
npm start
```

## Roles

| Rol      | Permisos                                              |
|----------|-------------------------------------------------------|
| ADMIN    | CRUD productos, ver ventas, dashboard completo        |
| VENDEDOR | Registrar ventas, consultar stock                     |

## Credenciales de Prueba

| Rol      | Email                    | Contraseña |
|----------|--------------------------|------------|
| ADMIN    | admin@farmabol.com       | Admin123!  |
| VENDEDOR | vendedor1@farmabol.com   | Vende123!  |

## Despliegue

Sistema desplegado en: [URL del despliegue]
