import { celdaLibro, getNroDeInventarioFromRow, rowToLibro } from '../../models/libro'
import { rowToPrestamo } from '../../models/prestamo'
import { type LibroRegistrado } from '@shared/models/libro'
import { leerPrestamos, modificarLibros } from '../../utils/datosExcel'
import { buscarFila } from '../../utils/excelhelpers'

const estaPrestado = (nroInventario: string) => leerPrestamos(({ worksheet }) =>
    !!buscarFila(worksheet, row => rowToPrestamo(row).nroLibro === nroInventario))

/** Un libro dado de baja nunca está prestado, así que se devuelve siempre como disponible */
const guardarFechaDeBaja = (nroInventario: string, fecha: Date | null): Promise<LibroRegistrado | null> =>
    modificarLibros(async ({ worksheet, writeWorkbook }) => {
        const row = buscarFila(worksheet, row => getNroDeInventarioFromRow(row) === nroInventario)
        if (!row) return null

        celdaLibro(row, 'fechaDeBaja').value = fecha
        row.commit()
        await writeWorkbook()
        return { ...rowToLibro(row), nombreSocio: '', numeroSocio: null, fechaDePrestamo: null }
    })

/** Guarda la fecha de hoy como fecha de baja. Un libro prestado no se puede dar de baja hasta que se devuelva */
export async function darDeBajaLibro(nroInventario: number | string): Promise<LibroRegistrado | null> {
    const nro = String(nroInventario)
    if (await estaPrestado(nro)) return null
    return guardarFechaDeBaja(nro, new Date())
}

export const reactivarLibro = (nroInventario: number | string) => guardarFechaDeBaja(String(nroInventario), null)
