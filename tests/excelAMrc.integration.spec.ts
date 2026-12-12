import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { excelAMrc } from '../electron/utils/crearArchivoMrc'
import { darDeBajaLibro } from '../electron/handlers/libros'
import { limpiarLibrosYPrestamos, prepararLibrosYPrestamos } from './helpers/prestamos'

const MRC_PATH = path.join(os.tmpdir(), 'biblio-test-export.mrc')

async function exportar() {
    await excelAMrc({ outputPath: MRC_PATH, excluirSinIsbn: false })
    return fs.readFileSync(MRC_PATH, 'utf8')
}

// en la fixture el inventario 1 (Bar del Infierno) esta disponible
describe('excelAMrc (integration)', () => {
    beforeEach(prepararLibrosYPrestamos, 30000)
    afterEach(() => {
        limpiarLibrosYPrestamos()
        fs.rmSync(MRC_PATH, { force: true })
    })

    it('Exporta los libros que no estan dados de baja', async () => {
        expect(await exportar()).toContain('Bar del Infierno')
    }, 30000)

    it('No exporta los libros dados de baja', async () => {
        await darDeBajaLibro(1)

        expect(await exportar()).not.toContain('Bar del Infierno')
    }, 30000)
})
