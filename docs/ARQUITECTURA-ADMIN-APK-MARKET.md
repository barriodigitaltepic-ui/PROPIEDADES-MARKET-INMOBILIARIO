# Arquitectura propuesta: Administrador independiente Market Inmobiliario

## Estado

Documento de diseño. No representa una APK construida ni autoriza publicar cambios en producción. El administrador será un proyecto independiente del portal público y del repositorio de catálogos.

## Objetivo

Administrar asesores, propiedades, publicación, fotografías y control privado de pagos desde una aplicación web instalable y APK Android. El portal público seguirá siendo de solo lectura y consumirá los JSON publicados.

## Módulos funcionales

1. **Acceso y seguridad**
   - Inicio de sesión con cuentas autorizadas.
   - Roles: administrador principal y operador, con permisos separados.
   - Cierre de sesión y expiración de sesión.
   - No guardar contraseñas, tokens de GitHub ni claves de servicio dentro del APK.

2. **Panel general**
   - Conteos de asesores activos/inactivos.
   - Propiedades pendientes, publicadas y retiradas.
   - Pagos próximos a vencer y vencidos, visibles solo para administradores autorizados.

3. **Asesores**
   - Alta, edición y consulta del expediente.
   - Activar/desactivar sin borrar el expediente.
   - Fotografía, nombre, descripción, ubicación, especialidad, perfil público y WhatsApp.
   - Publicación en el registro central `asesores/index.json`.

4. **Propiedades**
   - Alta y edición en el catálogo individual del asesor.
   - Carga y asociación de imágenes.
   - Estados: `revision_pendiente`, `corregir_datos`, `publicada`, `retirada`.
   - Regla obligatoria: solo publicar con `estado=publicada` y `visible_en_market=true`.
   - Retirar una ficha ocultándola; no eliminar archivos ni historial sin autorización expresa.

5. **Pagos privados**
   - Registro de concepto, importe, periodo, fecha de pago, vencimiento, comprobante y estado.
   - Esta información vive exclusivamente en base privada; nunca en JSON públicos ni en GitHub Pages.
   - El APK no debe mostrar información financiera a asesores ni visitantes.

6. **Auditoría**
   - Registrar quién realizó cada cambio, fecha, entidad, identificador, valor anterior y nuevo.
   - Registrar publicaciones, retiros, activaciones, desactivaciones y cambios de pagos.
   - No permitir operaciones destructivas sin confirmación y registro de auditoría.

## Arquitectura técnica y límites de confianza

- **APK / PWA:** interfaz de administración. No contiene secretos.
- **Autenticación:** proveedor de identidad con sesiones y roles.
- **Backend seguro:** funciones server-side autenticadas que validan permisos y realizan operaciones.
- **GitHub:** el backend actualiza los archivos JSON e imágenes del repositorio de catálogos mediante credencial almacenada como secreto del servidor.
- **Base privada:** conserva usuarios, roles, pagos, comprobantes y bitácora. No se expone mediante consultas públicas.
- **GitHub Pages:** sirve únicamente catálogo público, imágenes y datos aprobados.

No se debe llamar a GitHub Contents API desde el APK con un PAT. No se debe incluir una service-role key de Supabase en el APK. Las credenciales privilegiadas solo pueden existir en el entorno seguro del backend.

## Contrato de publicación

1. El backend verifica sesión, rol y permiso.
2. Valida los campos y archivos recibidos.
3. Guarda la información privada y el evento de auditoría cuando corresponda.
4. Actualiza primero el catálogo individual del asesor.
5. Actualiza el registro central al activar/desactivar un asesor.
6. Verifica la respuesta de GitHub y conserva el SHA de cada archivo para evitar sobrescrituras concurrentes.
7. La interfaz confirma la operación solo después de recibir éxito del backend.
8. El portal público muestra únicamente asesores activos y propiedades aprobadas.

## Endpoints server-side previstos

- `GET /admin/dashboard`
- `GET|POST /admin/advisors`
- `PATCH /admin/advisors/{id}`
- `GET|POST /admin/advisors/{id}/properties`
- `PATCH /admin/advisors/{id}/properties/{propertyId}`
- `POST /admin/advisors/{id}/properties/{propertyId}/publish`
- `POST /admin/advisors/{id}/properties/{propertyId}/withdraw`
- `GET|POST /admin/payments`
- `GET /admin/audit-log`

Todos requieren autenticación y autorización en el servidor; no basta con ocultar botones en la interfaz.

## Decisiones pendientes antes de construir

- Auditar y elegir el proyecto Supabase correcto; no reutilizar ni modificar bases existentes por suposición.
- Definir el proveedor de autenticación y el mecanismo de roles.
- Confirmar la cuenta/repositorio GitHub de destino y limitar la credencial a lo estrictamente necesario.
- Definir políticas de respaldo, retención de comprobantes y recuperación.
- Preparar primero un entorno de desarrollo; no conectar el APK a producción hasta completar pruebas.

## Criterios de aceptación

- Un usuario sin sesión no puede entrar al administrador ni llamar sus endpoints.
- Un operador no puede modificar pagos ni permisos si no tiene autorización.
- Crear un asesor produce expediente y registro central consistentes.
- Desactivar un asesor lo oculta del portal sin borrar sus archivos.
- Una propiedad pendiente nunca aparece en el catálogo público.
- Publicar y retirar una propiedad actualiza el JSON correcto y deja auditoría.
- No hay PAT, service-role key, contraseñas ni datos de pagos en el APK o archivos públicos.
- La APK usa los iconos oficiales del proyecto y no iconos genéricos de Android.
