# Biblio

Gestión de una biblioteca popular: catálogo de libros, préstamos y socios. El sistema actualmente lo usan 3 bibliotecas, cualquier cambio en el acceso o persistencia de los datos debe tener una migración. 

## Catálogo

**Libro**:
Una obra del catálogo identificada por su número de inventario. Es una sola entidad, se cargue con catalogación simple o MARC 21.
_Avoid_: Marc21, libro MARC, libro simple

**Libro registrado**:
Un libro ya guardado en el catálogo, junto con su estado de préstamo.
_Avoid_: LibroEnPrestamo

**Libro sin inventariar**:
Un libro que se presta sin tener número de inventario. Solo puede aparecer al registrar un préstamo, nunca en el ingreso al catálogo.
_Avoid_: libro S/N

**Modo de catalogación**:
El ajuste de la biblioteca (simple o MARC 21) que decide qué datos se pueden cargar de un libro y qué reglas debe cumplir. No cambia qué es un libro.
_Avoid_: tipo de libro

**Holding**:
Los datos del ejemplar físico de un libro: sede de origen, sede de retención, signatura, ISBN y nota pública.
_Avoid_: ejemplar MARC

**Sede**:
La biblioteca dueña de un libro o la que lo tiene, según el caso. Por defecto es la biblioteca configurada en los ajustes, y puede faltar si la biblioteca no tiene nombre.
_Avoid_: branch, sucursal

**Libro dado de baja**:
Un libro que sigue en el catálogo con la fecha en que se dio de baja. No se puede prestar, no cuenta en el total ni en los disponibles y no se exporta a MARC. Solo se puede dar de baja un libro que no está prestado, y se reactiva borrando la fecha.
_Avoid_: libro inactivo, libro eliminado

## Socios

**Cuota**:
El pago mensual de un socio, registrado mes a mes en el calendario de cuotas de cada año. Solo se gestiona si la biblioteca tiene activada la gestión de cuotas, aunque el registro de cada año se sigue creando igual. Se pueden ver las cuotas hasta el año actual o, según los ajustes, también las del año siguiente a partir de diciembre.
_Avoid_: pago, mensualidad

**Cuotas adeudadas**:
Los meses impagos desde la última cuota paga hasta el mes actual. Si el socio nunca pagó en el año actual se cuentan desde su ingreso. Cuando superan el máximo configurado el socio se da de baja automáticamente al abrirlo.
_Avoid_: deuda, meses vencidos

**Carácter del socio**:
Si el socio está activo (Regular) o dado de baja (Inactivo). Un carácter vacío cuenta como Regular. Un socio con cuotas desactualizadas cuenta como inactivo y vuelve a Regular al marcar una cuota.
_Avoid_: estado, condición

## Préstamos

**Préstamo**:
Un libro que tiene un socio ahora. Vive en `prestamos.xlsx`, separado del catálogo, con una copia del título y el autor del momento en que se prestó. Un libro tiene a lo sumo un préstamo activo. Al devolverlo sale de `prestamos.xlsx` y queda cerrado en el historial.
_Avoid_: libro prestado, LibroEnPrestamo

**Historial**:
El registro de todos los préstamos, abiertos y devueltos, en `prestamos_historial.xlsx`. Comparte el `idPrestamo` con el préstamo activo. No guarda libros sin inventariar ni préstamos sin socio.
