import { AnimatePresence, motion } from "motion/react"
import { type LibroRegistrado, formatLiteraryForm, getDatosDelDewey, getDeweyFromCallNumber, getGrupoLiterario } from "@shared/models"
import { useState } from "react"
import { useSettingsStore, useVistaStore } from "@/store"
import { cn, formatFecha, formatNro, formatTitulo } from "@/utils"
import { formatISBN } from "@shared/utils"
import { BotonBaja } from "./BotonBaja"

interface Props {
    libro: LibroRegistrado
}

export function DetallesLibro({ libro }: Props) {
    const [expandido, setExpandido] = useState(false)
    const { verEditarLibro, verHistorialLibro } = useVistaStore()
    const { numerosDeInventarioExternos } = useSettingsStore()
    const verHistorial = numerosDeInventarioExternos && !!libro.numeroInventario

    const nroInventario = formatNro(libro.numeroInventario)
    const literaryForm = formatLiteraryForm(libro.literaryForm) ?? getDatosDelDewey(libro.dewey).genero

    return (
        <>
            <AnimatePresence>
                {expandido && (
                    <motion.div
                    data-expandido
                    className="list-disc"
                    initial={{ opacity: 0, height: 0, }}
                    animate={{ opacity: 1, height: "auto", }}
                    exit={{ opacity: 0, height: 0, }}
                    style={{ overflow: "hidden", }}
                    onClick={() => setExpandido((prev) => !prev)}
                    >
                        <ListaDeDatos libro={libro} />
                        <span className="mt-4 flex gap-4">
                            { !!libro.numeroInventario &&
                                <button
                                    className="btn-secondary text-black/85 text-base pt-0.5 cursor-pointer hover:underline"
                                    onClick={() => verEditarLibro(libro.numeroInventario)}
                                >
                                    Editar Libro
                                </button>
                            }
                            { verHistorial &&
                                <button
                                    className="btn-secondary bg-accent/40 text-black/85 text-base pt-0.5 cursor-pointer hover:underline"
                                    onClick={() => verHistorialLibro(libro.numeroInventario)}
                                >
                                    Ver historial
                                </button>
                            }
                            <BotonBaja libro={libro} />
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>

            <div
                className={cn(
                    "mt-0.5 flex justify-between"
                )}
            >
                <span className={cn("flex gap-2 font-semibold opacity-80 mt-1", expandido && "hidden")}>
                    { nroInventario && <span className={cn("font-normal", libro.fechaDeBaja && "opacity-75")}>N° { nroInventario }</span> }
                    { !nroInventario && <span className="font-normal">S/N</span> }
                    { literaryForm !== "Desconocido" && <span>{ literaryForm }</span> }
                    { libro.authorCountry && <span className="opacity-70">{ libro.authorCountry }</span> }
                </span>
                <button
                    className="ml-auto text-sm self-end opacity-60 hover:opacity-100 transition-opacity hover:underline"
                    onClick={() => setExpandido(prev => !prev)}
                >
                    { expandido ? "Mostrar menos datos" : "Mostrar mas datos" }
                </button>
            </div>
        </>
    )
}

function ListaDeDatos({ libro }: { libro: LibroRegistrado }) {
    const publicNote = libro.holding.publicNote
    const signatura = libro?.holding?.callNumber || ""
    const dewey = (libro?.dewey ?? getDeweyFromCallNumber(signatura)) || ""
    const authorCountry = libro.authorCountry
    const literaryForm = formatLiteraryForm(libro.literaryForm)
    const grupoLiterario = getGrupoLiterario(libro?.authorCountry)
    const genres = libro?.literaryGenres || ""

    return (
        <ul className="pt-2 list-disc pl-6 text-base">
            { dewey &&
                <li className="group flex items-center justify-start">
                    <span className="flex gap-2 font-semibold opacity-80 cursor-default mr-1">
                        <span>CDD:</span>
                        <span>{ dewey }</span>
                    </span>
                </li>
             }
            <li className="group flex items-center justify-start">
                <span className="cursor-default mr-1">
                    <span className="font-semibold mr-2">N° de inventario:</span>
                    {  formatNro(libro.numeroInventario) || "S/N" }
                </span>
             </li>
            { literaryForm && 
                <li className="group flex items-center justify-start">
                    <span className="cursor-default mr-1">
                        <span className="font-semibold mr-2">Forma literaria:</span>
                        { literaryForm === "Desconocido" ? getDatosDelDewey(libro?.dewey).genero : literaryForm }
                    </span>
                </li>
            }
            { authorCountry && 
                <li className="group flex items-center justify-start">
                    <span className="cursor-default mr-1">
                        <span className="font-semibold mr-2">País de origen del autor:</span>
                        { authorCountry }
                    </span>
                </li>
            }
            { grupoLiterario && 
                <li className="group flex items-center justify-start">
                    <span className="cursor-default mr-1">
                        <span className="font-semibold mr-2">Grupo literario:</span>
                        { formatTitulo(grupoLiterario) }
                    </span>
                </li>
            }
            { genres &&
                <li className="group flex items-center justify-start opacity-75">
                    <span className="cursor-default mr-1">
                        <span className="mr-2">Genero literario:</span>
                        { genres }
                    </span>
                </li>
            }
            { publicNote && 
                <li className="group flex items-center justify-start">
                    <span className="cursor-default mr-1 mt-1">
                        <span className="font-semibold mr-2">Observaciones / Notas publicas:</span>
                        { publicNote }
                    </span>
                </li>
            }
            <span className="block w-full h-2.5" />
            { signatura &&
                <li className="group flex items-center justify-start opacity-75">
                    <span className="cursor-default mr-1">Signatura:</span>
                    { signatura }
                </li>
            }
            { libro.holding.barcode && 
                <li className="group flex items-center justify-start opacity-75">
                    <span className="cursor-default mr-1">Código de barras / ISBN:</span>
                    { formatISBN(libro.holding.barcode) }
                </li>
            }
            { libro.publisher && 
                <li className="group flex items-center justify-start opacity-75 cursor-default">
                    Editorial: { libro.publisher }
                </li>
            }
            { libro.edition && 
                <li className="group flex items-center justify-start opacity-75 cursor-default">
                    Edición: { libro.edition }
                </li>
            }
            { libro.placeOfPublication && 
            <li className="group flex items-center justify-start opacity-75 cursor-default">
                Lugar de publicación: { libro.placeOfPublication }
             </li>
            }
            { libro.publicationYear && 
                <li className="group flex items-center justify-start opacity-75 cursor-default">
                    Año de publicación: { libro.publicationYear }
                </li>
            }
            { libro.fechaDeIngreso && 
                <li className="group flex items-center justify-start opacity-75 cursor-default">
                    Fecha de ingreso al sistema: { formatFecha(libro.fechaDeIngreso) }
                </li>
            }
            { libro.fechaDeBaja &&
                <li className="group flex items-center justify-start opacity-75 cursor-default">
                    Fecha de baja: { formatFecha(libro.fechaDeBaja) }
                </li>
            }
        </ul>
    )
}