import { useLibrosClasificados, useSettingsStore } from "@/store"

export function RecuentoLibros() {
    const { vencidos: librosVencidos, disponibles: librosDisponibles, prestados: librosPrestados, total } = useLibrosClasificados()
    const { numerosDeInventarioExternos } = useSettingsStore()

    return (
        <section className="w-60 card card-secondary">
            <ul>
                <li>
                    <span className="font-semibold opacity-65">Libros adeudados: </span>
                    { librosVencidos.length }
                </li>
                <li>
                    <span className="font-semibold opacity-65">Libros prestados: </span>
                    { librosPrestados.length }
                </li>
                { numerosDeInventarioExternos &&
                    <li>
                        <span className="font-semibold opacity-65">Libros disponibles: </span>
                        { librosDisponibles.length }
                    </li>
                }
                <li className="mt-1">
                    <span className="font-semibold opacity-65">Total de Libros: </span>
                    { total }
                </li>
            </ul>
        </section>
    )
}