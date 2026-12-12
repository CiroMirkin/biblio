import { COLUMNAS_LIBRO, ENCABEZADO_FECHA_DE_BAJA } from '../models/libro'
import { modificarLibros } from './datosExcel'

/** Agrega el encabezado de la columna de fecha de baja a libros.xlsx si falta. Las filas no se tocan: celda vacía es un libro no dado de baja */
export async function migrarFechaDeBaja() {
  await modificarLibros(async ({ worksheet, writeWorkbook }) => {
    const encabezado = worksheet.getRow(1).getCell(COLUMNAS_LIBRO.fechaDeBaja)
    if (encabezado.value) return

    encabezado.value = ENCABEZADO_FECHA_DE_BAJA
    await writeWorkbook()
  })
}
