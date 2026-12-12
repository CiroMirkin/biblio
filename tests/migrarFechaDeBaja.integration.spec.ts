import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'
import { LIBROS_XLSX_PATH } from '../electron/constants'
import { migrarFechaDeBaja } from '../electron/utils/migrarFechaDeBaja'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FIXTURE_PATH = path.join(__dirname, 'fixtures', 'libros-template.xlsx')

async function leerLibrosDeDisco() {
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.readFile(LIBROS_XLSX_PATH)
    return workbook.getWorksheet('Hoja1')!
}

describe('migrarFechaDeBaja (integration)', () => {
    beforeEach(() => fs.copyFileSync(FIXTURE_PATH, LIBROS_XLSX_PATH))
    afterEach(() => fs.rmSync(LIBROS_XLSX_PATH, { force: true }))

    it('Agrega el encabezado de la fecha de baja sin tocar los libros', async () => {
        const antes = await leerLibrosDeDisco()
        const filasAntes = antes.rowCount
        const titulosAntes = antes.getColumn(5).values

        await migrarFechaDeBaja()

        const despues = await leerLibrosDeDisco()
        expect(despues.getRow(1).getCell(22).value).toBe('Fecha de baja (22)')
        expect(despues.rowCount).toBe(filasAntes)
        expect(despues.getColumn(5).values).toEqual(titulosAntes)
        despues.eachRow((row, rowIndex) => {
            if (rowIndex === 1) return
            expect(row.getCell(22).value ?? null).toBeNull()
        })
    }, 30000)

    it('Correrla de nuevo no modifica el archivo', async () => {
        await migrarFechaDeBaja()
        const contenido = fs.readFileSync(LIBROS_XLSX_PATH)

        await migrarFechaDeBaja()

        expect(fs.readFileSync(LIBROS_XLSX_PATH).equals(contenido)).toBe(true)
    }, 30000)
})
