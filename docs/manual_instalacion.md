# Manual de instalación

Sistema Web de Gestión y Seguimiento de Reclamos (SGSR) - Versión 1.0

Este manual explica cómo instalar el sistema en un servidor Linux, publicarlo, respaldarlo y actualizarlo.

## 1. Requisitos

| Componente | Versión o detalle |
|---|---|
| Node.js | 20 LTS o superior |
| MySQL | 8.0 o superior (usa `utf8mb4_0900_ai_ci` y restricciones `CHECK`) |
| Nginx | Como proxy inverso, con certificado HTTPS válido |
| PM2 | Para mantener la aplicación en ejecución (`npm install -g pm2`) |
| Cuenta SMTP | Para enviar el código de seguimiento y el aviso de cierre |
| Cliente `mysql` | Para ejecutar los scripts SQL (usan `DELIMITER`) |

## 2. Contenido del paquete

- Código de la aplicación (`src/`, `public/`, `package.json`, `package-lock.json`).
- `sql/esquema.sql`: crea la base, las tablas, los triggers, los roles y la categoría "Otros".
- `sql/datos_iniciales.sql`: crea la cuenta del Administrador del Sistema.
- `.env.example`: plantilla de configuración.
- `docs/manual_instalacion.md` y `docs/manual_usuario.md`.

`sql/datos_prueba_completos.sql` contiene datos ficticios para la demostración. **No se ejecuta en producción.**

## 3. Instalación

### 3.1 Base de datos

1. Crear la base y sus objetos:
   ```bash
   mysql -u root -p --default-character-set=utf8mb4 < sql/esquema.sql
   ```
2. Crear la cuenta del Administrador:
   ```bash
   mysql -u root -p --default-character-set=utf8mb4 sgsr_reclamos < sql/datos_iniciales.sql
   ```
3. Crear el usuario de MySQL que usará la aplicación:
   ```sql
   CREATE USER 'sgsr_app'@'localhost' IDENTIFIED BY '<clave segura>';
   GRANT SELECT, INSERT, UPDATE, DELETE ON sgsr_reclamos.* TO 'sgsr_app'@'localhost';
   ```

El usuario `sgsr_app` no tiene permisos `DROP` ni `TRIGGER`. Por eso, aunque la aplicación fuera atacada, no podría borrar tablas, vaciar el historial ni quitar los triggers que impiden modificar o eliminar registros de `historial_reclamo`.

La opción `--default-character-set=utf8mb4` es obligatoria: sin ella, los nombres de los roles pueden guardarse con tildes rotas.

### 3.2 Aplicación

1. Copiar el paquete al servidor, por ejemplo en `/opt/sgsr-reclamos`.
2. Instalar las dependencias de producción:
   ```bash
   npm ci --omit=dev
   ```
3. Crear la carpeta de evidencias, si no existe: `mkdir -p almacen_evidencias`. El usuario del sistema operativo que ejecuta la aplicación debe poder escribir en ella.
4. Copiar `.env.example` a `.env` y completar las variables (sección 4).
5. Iniciar la aplicación con PM2 y dejarla configurada para arrancar con el servidor:
   ```bash
   pm2 start src/servidor.js --name sgsr-reclamos
   pm2 save && pm2 startup
   ```
   `pm2 startup` muestra un comando que debe ejecutarse una vez con `sudo`.

### 3.3 Cambiar la contraseña temporal

`sql/datos_iniciales.sql` crea la cuenta `admin@ejemplo.com` con la contraseña temporal `Temporal#2026`. El panel no tiene una opción para cambiar contraseñas, así que el cambio se hace en la base de datos:

1. En la carpeta de la aplicación, generar el hash de la nueva contraseña (mínimo 8 caracteres):
   ```bash
   node -e "console.log(require('bcrypt').hashSync(process.argv[1], 10))" 'NuevaClaveSegura'
   ```
2. Reemplazar el hash y, si corresponde, el correo:
   ```sql
   UPDATE sgsr_reclamos.usuario
   SET contrasena_hash = '<hash generado>', correo_institucional = 'admin@banco.com.pe'
   WHERE correo_institucional = 'admin@ejemplo.com';
   ```

El mismo procedimiento sirve para restablecer la contraseña de cualquier usuario. El Administrador crea los demás usuarios desde **Usuarios** en el panel.

## 4. Variables del archivo `.env`

El archivo `.env` contiene claves. No se entrega en el paquete ni se copia a otros equipos.

| Variable | Descripción |
|---|---|
| `PUERTO` | Puerto local donde escucha la aplicación (por defecto 3000). Nginx redirige hacia él |
| `BD_HOST` | Servidor de MySQL (normalmente `localhost`) |
| `BD_PUERTO` | Puerto de MySQL (normalmente 3306) |
| `BD_USUARIO` | Usuario de MySQL de la aplicación (`sgsr_app`) |
| `BD_CLAVE` | Clave de ese usuario. Si contiene `#`, va entre comillas |
| `BD_NOMBRE` | Nombre de la base (`sgsr_reclamos`) |
| `JWT_SECRETO` | Texto aleatorio y largo (32 caracteres o más) para firmar las sesiones. Si cambia, todas las sesiones se cierran |
| `JWT_EXPIRACION` | Duración de la sesión del personal, por ejemplo `8h` |
| `SMTP_HOST` | Servidor de correo saliente |
| `SMTP_PUERTO` | Puerto SMTP (587 con STARTTLS o 465 con SSL) |
| `SMTP_USUARIO` | Cuenta que envía los correos |
| `SMTP_CLAVE` | Clave de esa cuenta o contraseña de aplicación |
| `CORREO_REMITENTE` | Remitente visible, por ejemplo `"Sistema de Reclamos <reclamos@banco.com.pe>"` |
| `CORREO_DESTINO_PRUEBA` | Solo para pruebas: si tiene valor, todos los correos van a esa dirección. **En producción debe quedar vacía** |

Si las variables `SMTP_*` están vacías, el sistema funciona pero no envía correos; el historial del reclamo registra que el envío se omitió.

Para generar un `JWT_SECRETO`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 5. Publicación de los dos enlaces

La aplicación sirve dos partes con públicos distintos:

| Parte | Rutas | Acceso |
|---|---|---|
| Portal público | `/`, `/portal/`, `/api/publico/`, `/api/autenticacion/` | Internet |
| Panel del personal | `/panel/`, `/api/internos/` | Solo red interna o VPN |

`/api/autenticacion/` debe ser accesible desde donde se usa el panel; si se prefiere, puede limitarse también a la red interna.

Ejemplo de configuración de Nginx (ajuste el dominio, los certificados y los rangos de red):

```nginx
server {
    listen 443 ssl;
    server_name reclamos.banco.com.pe;

    ssl_certificate     /etc/ssl/certs/reclamos.crt;
    ssl_certificate_key /etc/ssl/private/reclamos.key;

    client_max_body_size 30m;   # hasta 5 archivos de 5 MB

    # Panel y API interna: solo red interna o VPN
    location ~ ^/(panel|api/internos)(/|$) {
        allow 10.0.0.0/8;
        allow 192.168.0.0/16;
        deny all;
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }

    # Portal público
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}

server {
    listen 80;
    server_name reclamos.banco.com.pe;
    return 301 https://$host$request_uri;
}
```

El puerto 3000 no debe abrirse en el firewall: solo Nginx accede a él.

Enlaces resultantes:

- Portal público: `https://reclamos.banco.com.pe/`
- Panel del personal: `https://reclamos.banco.com.pe/panel` (desde la red interna o la VPN)

## 6. Respaldo diario

Se respaldan dos cosas: la base de datos y la carpeta `almacen_evidencias/`, porque la base solo guarda la ruta de cada archivo.

Ejemplo de script `/opt/sgsr-reclamos/respaldo.sh`:

```bash
#!/bin/bash
FECHA=$(date +%F)
DESTINO=/respaldos/sgsr
mkdir -p "$DESTINO"

# Base de datos (incluye los triggers)
mysqldump --single-transaction --no-tablespaces --triggers --routines --default-character-set=utf8mb4 \
    -u respaldo -p"$CLAVE_RESPALDO" sgsr_reclamos | gzip > "$DESTINO/bd-$FECHA.sql.gz"

# Evidencias
tar -czf "$DESTINO/evidencias-$FECHA.tar.gz" -C /opt/sgsr-reclamos almacen_evidencias

# Conserva 30 días
find "$DESTINO" -type f -mtime +30 -delete
```

Programarlo cada día a las 2:00 con `crontab -e`:

```
0 2 * * * /opt/sgsr-reclamos/respaldo.sh
```

Recomendaciones:

- Usar un usuario de MySQL solo para respaldos, con permisos `SELECT`, `SHOW VIEW`, `TRIGGER` y `LOCK TABLES`.
- Copiar los respaldos a otro servidor o almacenamiento.
- Probar la restauración al menos una vez al mes.

Para restaurar sobre un servidor sin la base: crear la base vacía (`CREATE DATABASE sgsr_reclamos CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;`), cargar el respaldo con `gunzip < bd-AAAA-MM-DD.sql.gz | mysql -u root -p --default-character-set=utf8mb4 sgsr_reclamos` y descomprimir las evidencias en la carpeta de la aplicación.

## 7. Actualizar a una nueva versión

1. Hacer un respaldo (sección 6).
2. Copiar el nuevo código sobre la carpeta de la aplicación **sin borrar** `.env` ni `almacen_evidencias/`.
3. Si la versión trae un script de cambios de base de datos, ejecutarlo con un usuario administrador de MySQL (no con `sgsr_app`).
4. Instalar dependencias y reiniciar:
   ```bash
   npm ci --omit=dev
   pm2 restart sgsr-reclamos
   ```
5. Revisar el registro con `pm2 logs sgsr-reclamos` e ingresar al portal y al panel para comprobar que funcionan.

Si algo falla, restaurar el código anterior y el respaldo de la base.

## 8. Comandos útiles

| Acción | Comando |
|---|---|
| Ver estado | `pm2 status` |
| Ver registros | `pm2 logs sgsr-reclamos` |
| Reiniciar | `pm2 restart sgsr-reclamos` |
| Detener | `pm2 stop sgsr-reclamos` |
