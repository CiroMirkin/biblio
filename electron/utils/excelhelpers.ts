import ExcelJS from 'exceljs'

export function getCellString(cell: ExcelJS.Cell): string {
  const val = cell.value
  if (!val) return ''
  
  if (typeof val === 'object' && 'text' in val) {
    return String((val as { text: unknown }).text ?? '')
  }
  if (typeof val === 'object' && 'result' in val) {
    return String((val as { result: unknown }).result ?? '')
  }
  return String(val)
}

/** Primera fila de datos (sin el encabezado) que cumple el predicado */
export function buscarFila(worksheet: ExcelJS.Worksheet, predicado: (row: ExcelJS.Row) => boolean): ExcelJS.Row | undefined {
  let encontrada: ExcelJS.Row | undefined
  worksheet.eachRow((row, rowIndex) => {
    if (rowIndex === 1 || encontrada) return
    if (predicado(row)) encontrada = row
  })
  return encontrada
}
