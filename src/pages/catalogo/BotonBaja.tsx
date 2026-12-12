import { useState } from "react"
import { type LibroRegistrado } from "@shared/models"
import { useLibrosStore } from "@/store"
import { Spinner } from "@/components"
import { cn } from "@/utils"

export function BotonBaja({ libro }: { libro: LibroRegistrado }) {
    const { darDeBaja, reactivar } = useLibrosStore()
    const [dandoDeBaja, setDandoDeBaja] = useState(false)
    const nro = libro.numeroInventario
    if (!nro) return null

    const dadoDeBaja = !!libro.fechaDeBaja
    const prestado = !!libro.fechaDePrestamo

    const handleBaja = async () => {
        setDandoDeBaja(true)
        try {
            await darDeBaja(nro)
        }
        finally {
            setDandoDeBaja(false)
        }
    }

    return (
        <button
            className={cn(
                "btn-secondary text-base pt-0.5 cursor-pointer hover:underline disabled:opacity-40 disabled:no-underline",
                dadoDeBaja ? "bg-greem/15 text-green-800" : "bg-red/15 text-red/70",
            )}
            disabled={dandoDeBaja || (!dadoDeBaja && prestado)}
            title={!dadoDeBaja && prestado ? "Un libro en préstamo no se puede dar de baja" : undefined}
            // el panel no se colapsa, así se ve el cambio de botón
            onClick={(e) => {
                e.stopPropagation()
                if (dadoDeBaja) reactivar(nro)
                else handleBaja()
            }}
        >
            { dandoDeBaja &&
                <span className="flex gap-1.5 items-center">
                    <Spinner /> Dando de baja...
                </span>
            }
            { !dandoDeBaja && (dadoDeBaja ? "Reactivar" : "Dar de baja") }
        </button>
    )
}
