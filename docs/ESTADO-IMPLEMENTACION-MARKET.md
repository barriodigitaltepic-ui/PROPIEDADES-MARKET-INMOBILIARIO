# Estado técnico y siguiente fase: Market Inmobiliario

Fecha: 2026-12-24
Rama de trabajo: `market-catalogos-asesores-20261224`

## Lo que ya está preparado

- Registro central: `asesores/index.json`.
- Catálogo independiente de Rodrigo: `asesores/rodrigo-maldonado/index.json`.
- Perfil de asesor: `asesores/rodrigo-maldonado/asesor.json`.
- Lector del catálogo: `catalogos.js`, conectado desde `index.html`.
- La interfaz original y sus estilos se conservan; el lector sustituye las tarjetas estáticas cuando termina de cargar.
- El lector consulta únicamente asesores con `activo: true` y `estado: "activo"`.
- Una ficha solo se presenta si `estado: "publicada"` y `visible_en_market: true`.
- Los siete archivos fotográficos heredados existen en `images/`; las fichas apuntan a esas imágenes sin duplicarlas.
- La rama no se ha fusionado con `main` ni desplegado a GitHub Pages.

## Estado inicial de datos

Las siete fichas se encuentran en revisión y ocultas. Dos Lagunas tiene además `estado: "corregir_datos"`. No se deben inventar ni actualizar precios o disponibilidad sin confirmación comercial.

## Contrato mínimo de una ficha

Campos requeridos:
- `id`: identificador único dentro del catálogo del asesor.
- `nombre`, `tipo`, `ubicacion`, `resumen`, `imagen`.
- `precio_publicado`: texto informativo, sujeto a validación.
- `estado`: `revision_pendiente`, `corregir_datos`, `aprobada`, `publicada` o `retirada`.
- `visible_en_market`: booleano; solo puede ser true después de aprobar la ficha.

## Diseño del Administrador Market (APK independiente)

Módulos requeridos:
1. Acceso administrativo autenticado.
2. Alta y edición de asesores.
3. Alta de propiedades con varias fotografías y carga al repositorio.
4. Bandeja de revisión de cada asesor y sus propiedades.
5. Vista previa de ficha antes de aprobar.
6. Acciones explícitas: solicitar corrección, aprobar, publicar, ocultar y retirar.
7. Registro privado de pagos, vencimientos y comprobantes.
8. Registro de auditoría: quién hizo cada cambio y cuándo.

## Seguridad obligatoria para escritura en GitHub

- Nunca colocar un Personal Access Token, clave privada de GitHub o secreto de servidor dentro del APK, JavaScript público o repositorio.
- La APK debe autenticarse con un servicio backend.
- El backend debe validar usuario, rol, asesor autorizado, tamaño y tipo de imágenes, rutas permitidas y cambios de estado.
- El backend debe escribir únicamente en el repositorio y rama autorizados.
- La publicación debe requerir permiso administrativo; cargar una ficha nunca equivale a publicarla.
- Mantener secretos solo en variables protegidas del backend/Edge Function.
- Registrar operaciones de escritura y rechazos.

## Revisión de Supabase antes de reutilizarlo

Se inspeccionó en modo lectura el proyecto llamado CRM Market (`bzpfziiggxddgobtptlf`). Contiene tablas CRM de propiedades, prospectos, tareas, citas, publicación y notificaciones. Las tablas examinadas tienen RLS habilitado y políticas orientadas al propietario del CRM. No se identificó una estructura de pagos/administración de asesores adecuada para Market.

**Decisión técnica:** no reutilizar esas tablas CRM como almacén de pagos ni modificar ese proyecto para este flujo. Antes de implementar el backend, elegir/confirmar un proyecto Supabase dedicado a Market o crear uno autorizado, revisar documentación/changelog vigente, diseñar tablas privadas con RLS y probar permisos.

## Criterios antes de publicar

- Validar en navegador la carga de registro, asesor, fichas e imágenes.
- Probar asesor desconectado, asesor activo sin propiedades publicadas, ficha pendiente, ficha publicada y ficha retirada.
- Probar búsqueda por nombre, ubicación, tipo y palabras clave.
- Verificar escritorio y móvil.
- Revisar rutas de WhatsApp y perfil del asesor.
- Revisar que ningún dato privado aparezca en JSON públicos.
- Solo después de aprobar pruebas, preparar Pull Request hacia `main`; nunca fusionar la rama anterior `market-organizacion-asesores-20261224`.
