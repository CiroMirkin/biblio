import { type LibroRegistrado } from "@shared/models"
import { useLibrosStore } from "@/store"
import { cn } from "@/utils"

export function BotonBaja({ libro }: { libro: LibroRegistrado }) {
    const { darDeBaja, reactivar } = useLibrosStore()
    const nro = libro.numeroInventario
    if (!nro) return null

    const dadoDeBaja = !!libro.fechaDeBaja
    const prestado = !!libro.fechaDePrestamo

    return (
        <button
            className={cn(
                "btn-secondary text-base pt-0.5 cursor-pointer hover:underline disabled:opacity-40 disabled:no-underline",
                dadoDeBaja ? "bg-greem/15 text-green-800" : "bg-red/15 text-red/70",
            )}
            disabled={!dadoDeBaja && prestado}
            title={!dadoDeBaja && prestado ? "Un libro en préstamo no se puede dar de baja" : undefined}
            // el panel no se colapsa, así se ve el cambio de botón
            onClick={(e) => {
                e.stopPropagation()
                if (dadoDeBaja) reactivar(nro)
                else darDeBaja(nro)
            }}
        >
            { dadoDeBaja ? "Reactivar" : "Dar de baja" }
        </button>
    )
}
