
export type IdEnLibros = 'Código de Barras' | 'N° de Inventario'

/** Hasta qué año se pueden ver las cuotas. Siempre se ven el año actual y los anteriores */
export type AniosVisiblesDeCuotas = 'hastaAnioActual' | 'siguienteEnDiciembre'

export interface Settings {
  limiteDeDias: number
  maximoLibrosEnPrestamo: number
  maximoDeCuotasAdeudadas: number
  fechaDePrestamoAutomatica: boolean
  precioCuota: number
  gestionDeCuotas: boolean
  numerosDeInventarioExternos: boolean
  vincularSocios: boolean
  catalogacionSimple: boolean
  nombreBiblioteca: string
  sugerirNuevosNumerosDeInventario: boolean
  aniosVisiblesDeCuotas: AniosVisiblesDeCuotas
}

const DICIEMBRE = 11

export const anioMaximoDeCuotas = (aniosVisibles: AniosVisiblesDeCuotas, hoy = new Date()): number => {
  const anioActual = hoy.getFullYear()
  if (aniosVisibles === 'siguienteEnDiciembre' && hoy.getMonth() === DICIEMBRE) return anioActual + 1
  return anioActual
}

export async function getAll(): Promise<Settings> {
  return window.electronAPI.settingsGetAll()
}

export async function get<K extends keyof Settings>(key: K): Promise<Settings[K]> {
  return window.electronAPI.settingsGet(key)
}

export async function set<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  return window.electronAPI.settingsSet(key, value)
}
