import { type Libro } from "@shared/models"
import { cn } from "@/utils"
import { DetallesLibro } from "./DetallesLibro"
import { PillDadoDeBaja } from "./PillDadoDeBaja"

type Props = {
    libro: Libro
}

export function LibroDisponible({ libro }: Props) {
    
    return (
        <li className="card group/libro">
            <div className="flex gap-1 justify-between items-start">
                {/* atenuado mientras está colapsado: DetallesLibro marca data-expandido al desplegar */}
                <div
                    className={cn(
                        libro.fechaDeBaja && "opacity-60 group-has-[[data-expandido]]/libro:opacity-100"
                    )}
                >
                    <p className="font-semibold text-xl">{libro.titulo}</p>
                    <p className="text-base">{libro.autor}</p>
                </div>

                {libro.fechaDeBaja
                    ? <PillDadoDeBaja />
                    : <span className="text-base font-semibold text-greem">Disponible</span>
                }
            </div>
            <DetallesLibro libro={libro} />
        </li>
    )
}