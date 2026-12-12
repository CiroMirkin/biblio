import type ExcelJS from 'exceljs'
import { modificarLibros } from "../../utils/datosExcel"
import { getNroDeInventarioFromRow, rowToLibro, writeLibro } from "../../models/libro"
import { type DatosLibro, type LibroRegistrado } from "@shared/models/libro"
import { type DatosPrestamo } from "@shared/models/prestamo"
import { actualizarNroLibroEnHistorial } from '../historial'
import { actualizarLibroEnPrestamo } from '../prestamos/actualizarLibroEnPrestamo'

export const editarDatosLibro = async (nroInventario: number, datos: Partial<DatosLibro & DatosPrestamo>): Promise<LibroRegistrado | null> => {
    const newLibro = await modificarLibros(async ({ worksheet, writeWorkbook }) => {
        let targetRow: ExcelJS.Row | null = null
        const {
            nombreSocio: _,
            numeroSocio: __,
            fechaDePrestamo: ___,
            ...nuevosDatos
        } = datos

        worksheet.eachRow((row, rowIndex) => {
            if (rowIndex === 1) return
            const nro = getNroDeInventarioFromRow(row)

            if (nro === String(nroInventario) && !targetRow) {
                targetRow = row
            }
        })

        if (!targetRow) return null

        const libroGuardadoActualmente = rowToLibro(targetRow)
        if (nuevosDatos.titulo === '' && libroGuardadoActualmente.titulo) return null

        if ('numeroInventario' in nuevosDatos && !nuevosDatos.numeroInventario) return null

        const numeroInventarioFinal = 'numeroInventario' in nuevosDatos
            ? nuevosDatos.numeroInventario
            : libroGuardadoActualmente.numeroInventario

        let nroInventarioDuplicado = false  
        worksheet.eachRow((row, rowIndex) => {
            if (rowIndex === 1) return
            if (row.number === targetRow!.number) return 

            const nro = getNroDeInventarioFromRow(row)
            if (nro === String(numeroInventarioFinal)) {
                nroInventarioDuplicado = true
            }
        })
        if (nroInventarioDuplicado) return null

        const newLibro: LibroRegistrado = {
            ...libroGuardadoActualmente,
            ...nuevosDatos,
            numeroInventario: numeroInventarioFinal,
            fechaDeBaja: libroGuardadoActualmente.fechaDeBaja,
            holding: { ...libroGuardadoActualmente.holding, ...nuevosDatos.holding },
        }

        writeLibro(targetRow, newLibro)
        await writeWorkbook()
        return newLibro
    })

    if (!newLibro) return null

    if (String(nroInventario) !== String(newLibro.numeroInventario)) {
      await actualizarNroLibroEnHistorial(String(nroInventario), String(newLibro.numeroInventario))
    }

    const prestamo = await actualizarLibroEnPrestamo(String(nroInventario), newLibro)
    return {
        ...newLibro,
        nombreSocio: prestamo?.nombreSocio ?? '',
        numeroSocio: prestamo?.nroSocio ?? null,
        fechaDePrestamo: prestamo?.fechaPrestamo ?? null,
    }
}