# Contrato de conexión: Administrador Market y catálogos

## Catálogo público

- `asesores/index.json` es el registro central de asesores conectados.
- Cada asesor tiene `asesores/{id}/asesor.json` y `asesores/{id}/index.json`.
- El índice de cada asesor contiene únicamente sus propiedades.
- `activo: false` en el registro central desconecta al asesor sin borrar sus archivos.
- Una propiedad solo se muestra cuando `visible_en_market` es `true` y su estado es `publicada`.
- El buscador general consulta todos los catálogos activos; la búsqueda por nombre filtra por asesor.

## Flujo de revisión

1. La APK crea el expediente del asesor y sus archivos JSON.
2. El índice del asesor queda disponible para revisión.
3. Cada propiedad nueva se guarda con `estado: revision_pendiente` y `visible_en_market: false`.
4. El administrador revisa ficha e imágenes.
5. Solo al aprobar se cambia a `estado: publicada` y `visible_en_market: true`.
6. Al retirar una propiedad se desactiva sin borrar el historial de archivos.

## Responsabilidades

- GitHub Pages aloja catálogos públicos e imágenes.
- La APK administradora escribe en el repositorio mediante un servicio autenticado; nunca debe incluir un token personal de GitHub en el APK.
- Los pagos, fechas, comprobantes y estado de cuenta se guardan en una base privada con acceso restringido; nunca dentro de JSON públicos.
- La base Supabase de Market debe validarse y auditarse antes de crear tablas o credenciales.

## Estado inicial

Las siete fichas heredadas están agrupadas provisionalmente bajo Rodrigo por indicación del administrador. Todas quedan pendientes de revisión y no se habilitan automáticamente para publicación. Las imágenes siguen apuntando a la carpeta heredada `images/` hasta validar la migración.
