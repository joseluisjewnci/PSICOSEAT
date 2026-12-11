# PSICOSEAT – React + Vite

## Funcionalidades de acceso (prototipo local)
- Crear cuenta con nombres, apellidos, tipo y número de documento, correo electrónico, rol, contraseña y confirmación.
- Roles disponibles: Administrador, Profesional psicosocial, Coordinador y Metodólogo.
- El número de documento identifica la cuenta y se utiliza para iniciar sesión junto con la contraseña.
- Después de validar las credenciales, el sistema recupera el rol guardado en esa cuenta y muestra la navegación permitida para ese rol.
- Las cuentas se guardan en `localStorage` del navegador y las contraseñas se convierten en un hash SHA-256 para esta demostración.

## Ejecutar
```bash
npm install
npm run dev
```

## Importante
Este proyecto es un prototipo de frontend. La selección de rol en el registro sirve para pruebas locales; antes de publicar PSICOSEAT se debe conectar a un backend y PostgreSQL. El backend debe autorizar qué persona puede crear cuentas y asignar cada rol, validar permisos en cada operación y almacenar contraseñas con un algoritmo apropiado para contraseñas (por ejemplo, Argon2id o bcrypt). No se debe confiar en el rol enviado desde el navegador ni en `localStorage` como mecanismo de seguridad.
