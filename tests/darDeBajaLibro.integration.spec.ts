import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import ExcelJS from 'exceljs'
import { darDeBajaLibro, editarDatosLibro, getLibros, reactivarLibro } from '../electron/handlers/libros'
import { LIBROS_XLSX_PATH } from '../electron/constants'
import { limpiarLibrosYPrestamos, prepararLibrosYPrestamos } from './helpers/prestamos'

// en la fixture el inventario 2 está prestado a Julia (9)
const NRO_PRESTADO = '2'

async function nroDisponible(): Promise<string> {
    const libro = (await getLibros()).find(l => l.fechaDePrestamo == null && !String(l.numeroInventario).startsWith('SN-'))
    return String(libro!.numeroInventario)
}

async function fechaDeBajaEnDisco(nro: string) {
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.readFile(LIBROS_XLSX_PATH)
    let valor: ExcelJS.CellValue | undefined
    workbook.getWorksheet('Hoja1')!.eachRow((row, rowIndex) => {
        if (rowIndex === 1) return
        if (String(row.getCell(6).value) === nro) valor = row.getCell(22).value
    })
    return valor ?? null
}

const esHoy = (fecha: unknown) => fecha instanceof Date && fecha.toDateString() === new Date().toDateString()

describe('darDeBajaLibro y reactivarLibro (integration)', () => {
    beforeEach(prepararLibrosYPrestamos, 30000)
    afterEach(limpiarLibrosYPrestamos)

    it('Dar de baja un libro disponible guarda la fecha de hoy', async () => {
        const nro = await nroDisponible()

        const libro = await darDeBajaLibro(nro)

        expect(esHoy(libro?.fechaDeBaja)).toBe(true)
        expect(esHoy(await fechaDeBajaEnDisco(nro))).toBe(true)
    }, 30000)

    it('No se puede dar de baja un libro prestado', async () => {
        const libro = await darDeBajaLibro(NRO_PRESTADO)

        expect(libro).toBeNull()
        expect(await fechaDeBajaEnDisco(NRO_PRESTADO)).toBeNull()
    }, 30000)

    it('No se puede dar de baja un libro que no existe', async () => {
        expect(await darDeBajaLibro('99999')).toBeNull()
    }, 30000)

    it('Reactivar un libro dado de baja borra la fecha de baja', async () => {
        const nro = await nroDisponible()
        await darDeBajaLibro(nro)

        const libro = await reactivarLibro(nro)

        expect(libro?.fechaDeBaja).toBeNull()
        expect(await fechaDeBajaEnDisco(nro)).toBeNull()
    }, 30000)

    it('Editar un libro dado de baja conserva la fecha de baja', async () => {
        const nro = await nroDisponible()
        await darDeBajaLibro(nro)

        const libro = await editarDatosLibro(Number(nro), { titulo: 'Titulo Nuevo', fechaDeBaja: null })

        expect(esHoy(libro?.fechaDeBaja)).toBe(true)
        expect(esHoy(await fechaDeBajaEnDisco(nro))).toBe(true)
    }, 30000)
})
