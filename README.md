# Hola Mundo PaaS — AWS Elastic Beanstalk

Proyecto mínimo (sin dependencias externas) para la tarea **GPWP-139 (PaaS)**.

- **Estudiante:** Ioshua Rosero (`igabrielrm`)
- **Proyecto:** ESPACIO
- **Plataforma:** AWS Elastic Beanstalk (Node.js puro)

## Qué incluye
- Servidor Node.js usando solo el módulo nativo `http` (sin Express ni paquetes externos).
- Escucha en `process.env.PORT || 8080` (compatible con Elastic Beanstalk).
- **`GET /`**: dashboard web (dark mode) que muestra:
  - Estado real del proceso/instancia (ambiente `APP_ENV`, uptime, memoria, plataforma, versión de Node).
  - **Bitácora funcional de despliegues** (QA/PROD) en memoria RAM.
- **API REST:**
  - `GET /api/status` — estado del proceso.
  - `GET /api/logs` — lista registros.
  - `POST /api/logs` — crea registro (`{ "message": "...", "env": "QA|PROD" }`).
  - `DELETE /api/logs/:id` — elimina registro.
- **`GET /health`**: health check para Elastic Beanstalk (responde `200 OK` JSON).

## Estructura
```text
hola-mundo-beanstalk/
├── server.js       # Servidor HTTP + API + dashboard
├── package.json    # script start (sin dependencias)
├── .gitignore
└── README.md
```

## Ejecución local
Requisito: Node.js 18+.

```bash
npm start
# o
node server.js
```

Abrir:
- Dashboard: `http://localhost:8080/`
- Health check: `http://localhost:8080/health`

## Variables de entorno
- `PORT`: puerto del servidor (Elastic Beanstalk lo asigna automáticamente).
- `APP_ENV`: etiqueta de ambiente para mostrar en la UI/health (`QA` o `PROD`).

Ejemplo local (PowerShell):
```powershell
$env:APP_ENV="QA"; node server.js
```

## Nota sobre Elastic Beanstalk
- EB no tiene costo propio, pero sí cobran los recursos AWS subyacentes (EC2, ALB, EBS, etc.).
- Para el entorno, configurar el health check a `/health`.
- El `Procfile` no es necesario porque `npm start` funciona, pero puede agregarse si se desea.

## URL
- Producción (main): _pendiente_
- QA (qa): _pendiente_
