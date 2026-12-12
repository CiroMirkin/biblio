# SPEC 07 — Baja de libros

**Estado:** Implemented, **Dependencias:** SPEC 05, **Fecha:** 2026-12-12
**Objetivo:** Poder dar de baja y reactivar un libro del catálogo, guardando en `libros.xlsx` la fecha de baja, mostrando la pill "Dado de baja" en el catálogo y bloqueando su préstamo.

---

## Scope

**Incluido:**

- Columna 22 "Fecha de baja (22)" en `libros.xlsx`, con la fecha en que se dio de baja. Celda vacía significa que el libro no está dado de baja.
- Migración idempotente que escribe el encabezado de la columna 22 si falta, sin tocar filas. Se agrega también a `templates/libros.xlsx`.
- Handlers `darDeBajaLibro(nroInventario)` y `reactivarLibro(nroInventario)` expuestos por IPC.
- Botones "Dar de baja" y "Reactivar" en el panel expandido de `DetallesLibro`, como último botón después de "Editar libro" y "Ver historial". "Dar de baja" va en rojo con fondo rojo transparente y "Reactivar" en verde oscuro con fondo verde transparente. Solo se muestran si el libro tiene número de inventario.
- "Dar de baja" queda deshabilitado mientras el libro esté prestado, con el title "Un libro en préstamo no se puede dar de baja". "Reactivar" siempre está habilitado.
- Sin confirmación: la pill aparece al instante al dar de baja.
- Pill "Dado de baja", roja, en `LibroDisponible` en el lugar de "Disponible". Un libro prestado no puede estar dado de baja, así que `LibroEnPrestamo` no la muestra.
- "Fecha de baja: dd/mm/aaaa" en la lista desplegable de `DetallesLibro`.
- Los libros dados de baja siguen apareciendo en la búsqueda, con el mismo orden.
- `RecuentoLibros` los excluye de "Total de libros" y de "Libros disponibles". No se muestra un conteo de bajas. Como un libro dado de baja nunca está prestado, tampoco aparece en "Prestados" ni en "Adeudados".
- `FilaCargaLibro` no deja prestar un libro dado de baja y muestra en rojo "El libro está dado de baja", igual que el error de libro ya prestado. `addLibroPrestado` también lo rechaza.
- La exportación MARC (`excelAMrc`) omite los libros dados de baja. El subtítulo de "Descargar registros" en `DescargarArchivoMrc` agrega "Los libros dados de baja no se exportan."
- Editar un libro dado de baja no borra su fecha de baja.
- Término **Libro dado de baja** en `CONTEXT.md`.

**No incluido:**

- Confirmación antes de dar de baja.
- Toggle para incluir los libros dados de baja en la exportación MARC.
- Cambios en la importación MARC: no lee ni escribe la baja.
- Cambios en la sincronización desde Sheets y en la copia de los Excel. La copia incluye la columna nueva porque copia los archivos tal cual.
- Elegir una fecha de baja distinta de la del día.
- Motivo de la baja.

---

## Modelo de datos

`shared/models/libro.ts`, en `Libro`:

```typescript
fechaDeBaja?: Date | null   // null o ausente: no está dado de baja
```

`electron/models/libro.ts`:

```typescript
export const COLUMNAS_LIBRO = {
    // ...columnas 1 a 21 sin cambios
    fechaDeBaja: 22,
} as const
```

- `rowToLibro` lee `fechaDeBaja` con la misma lógica que `getFechaDeIngresoFromRow`.
- `writeLibro` no escribe `fechaDeBaja`. Solo la escriben `darDeBajaLibro` (fecha del día) y `reactivarLibro` (celda vacía). Así editar un libro no la pisa.

Encabezado en `libros.xlsx`, fila 1, columna 22: `Fecha de baja (22)`, siguiendo el formato `Nombre (n°)` de las otras columnas.

Handlers nuevos en `electron/handlers/libros/`:

| Función | Parámetros | Retorno | Rechaza (devuelve `null`) |
|---------|-----------|---------|---------------------------|
| `darDeBajaLibro` | `(nroInventario: string)` | `Promise<LibroRegistrado \| null>` | libro inexistente, libro con préstamo activo en `prestamos.xlsx` |
| `reactivarLibro` | `(nroInventario: string)` | `Promise<LibroRegistrado \| null>` | libro inexistente |

---

## Plan de implementación

1. Agregar `fechaDeBaja` a `Libro` y a `COLUMNAS_LIBRO`, y leerla en `rowToLibro`. Test unitario en `tests/rowToLibro.unit.spec.ts`: la celda vacía da `null` y una fecha da `Date`.
2. Crear `electron/utils/migrarFechaDeBaja.ts`, que escribe `Fecha de baja (22)` en la fila 1 si la celda está vacía, y llamarla en `electron/main.ts` después de `migrarPrestamos()`. Agregar el encabezado a `templates/libros.xlsx`. Test de integración: crea el encabezado y una segunda corrida no cambia nada.
3. Crear `darDeBajaLibro` y `reactivarLibro` con tests de integración en `tests/darDeBajaLibro.integration.spec.ts`. Cubren: guarda la fecha del día, rechaza un libro prestado, reactivar vacía la celda y editar con `editarDatosLibro` conserva la fecha.
4. Exponer los dos handlers en `ipcHandlers.ts`, `preload.ts` y `src/types/electron.d.ts`, y agregar las acciones `darDeBaja` y `reactivar` a `useLibrosStore`, que actualizan el libro en el estado para que la pill aparezca al instante.
5. Rechazar en `addLibroPrestado` un libro del catálogo con `fechaDeBaja`, con un test en `tests/addLibroPrestado.integration.spec.ts`. En `FilaCargaLibro`, mostrar "El libro está dado de baja" en rojo, con el mismo mecanismo que `enPrestamo`.
6. UI del catálogo: botones en `DetallesLibro`, "Fecha de baja" en `ListaDeDatos` y pill "Dado de baja" en `LibroDisponible`, en el lugar de "Disponible".
7. Excluir las bajas de `disponibles` en `clasificarLibros` y del total en `RecuentoLibros`, con un test en `tests/clasificarLibros.unit.spec.ts`.
8. Filtrar las bajas en `excelAMrc` y agregar el texto en `DescargarArchivoMrc`.
9. Agregar **Libro dado de baja** a `CONTEXT.md`, en la sección Catálogo.

---

## Criterios de aceptación

- [ ] Al abrir la app con un `libros.xlsx` sin la columna 22 aparece el encabezado `Fecha de baja (22)` y las filas no cambian.
- [ ] Al abrirla de nuevo no se modifica el archivo.
- [ ] "Dar de baja" escribe la fecha del día en la columna 22 del libro.
- [ ] La pill "Dado de baja" aparece sin recargar la vista.
- [ ] "Reactivar" deja vacía la columna 22 y la pill desaparece.
- [ ] Con el libro prestado, "Dar de baja" está deshabilitado, muestra el title "Un libro en préstamo no se puede dar de baja" y el handler devuelve `null`.
- [ ] Al devolver el libro, "Dar de baja" se habilita.
- [ ] La lista desplegable muestra "Fecha de baja: dd/mm/aaaa" solo para libros dados de baja.
- [ ] Un libro dado de baja aparece en la búsqueda en la misma posición que antes.
- [ ] "Total de libros" y "Libros disponibles" no cuentan los libros dados de baja.
- [ ] Al cargar un libro dado de baja en `FilaCargaLibro` aparece en rojo "El libro está dado de baja" y no se registra el préstamo.
- [ ] `addLibroPrestado` devuelve `null` para un libro dado de baja.
- [ ] Editar un libro dado de baja conserva su fecha de baja.
- [ ] El `.mrc` exportado no contiene libros dados de baja.
- [ ] "Descargar registros" muestra "Los libros dados de baja no se exportan."
- [ ] Ningún texto nuevo usa mayúsculas sostenidas ni el separador "·".
- [ ] `CONTEXT.md` define **Libro dado de baja**.

---

## Decisiones

- **Sí:** guardar la fecha de baja en lugar de un booleano. Dice cuándo se dio de baja sin agregar otra columna.
- **Sí:** la fecha es la del día, automática, igual que `fechaDeIngreso`.
- **Sí:** reactivar vaciando la celda, igual que pasa con los socios.
- **Sí:** bloquear el préstamo de un libro dado de baja. El pedido inicial lo permitía, pero se cambió para tratarlo como el error de libro ya prestado.
- **Sí:** no dejar dar de baja un libro prestado. Primero se devuelve.
- **No:** confirmación antes de dar de baja. Se revierte con un clic en "Reactivar".
- **Sí:** el botón deshabilitado explica el motivo con un title, sin texto visible al lado.
- **Sí:** los dados de baja quedan fuera del total y de disponibles, sin un conteo aparte.
- **Sí:** `writeLibro` no toca la columna 22, así la edición no la pisa por accidente.
- **No:** toggle en la exportación MARC. Se omiten siempre y Ajustes lo avisa. Si hiciera falta exportarlos, Koha tiene `952$0` (estado retirado).
- **Sí:** el encabezado es `Fecha de baja (22)`, legible y con el formato de las otras columnas.
- **Sí:** la migración solo agrega el encabezado. Las bibliotecas que ya usan el sistema no tienen bajas, y una celda vacía ya significa activo.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Se importa una copia de seguridad vieja sin la columna 22 | Todos sus libros quedan activos y el encabezado se escribe en el siguiente arranque. |
| El script de Sheets agrega filas usando los encabezados leídos | Lee la columna 22 como un encabezado más y la deja vacía en las filas nuevas, o sea, activas. |

---

## Lo que **no** está en esta spec

- Confirmación al dar de baja.
- Toggle para exportar los libros dados de baja e importar la baja desde MARC.
- Fecha de baja elegida a mano o motivo de la baja.
