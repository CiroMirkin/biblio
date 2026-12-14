import { Toggle } from "@/components"
import { useSettingsStore } from "@/store"

export function AniosVisiblesDeCuotas() {
    const { aniosVisiblesDeCuotas, updateSetting } = useSettingsStore()

    const cambiar = (soloHastaAnioActual: boolean) =>
        updateSetting('aniosVisiblesDeCuotas', soloHastaAnioActual ? 'hastaAnioActual' : 'siguienteEnDiciembre')

    return (
        <section>
            <h2 className="text-lg mb-2">Calendario de cuotas:</h2>
            <Toggle
                labelOn="Quiero ver las cuotas hasta el año actual."
                labelOff="Quiero comenzar a ver las cuotas del año siguiente en diciembre."
                value={aniosVisiblesDeCuotas === 'hastaAnioActual'}
                onChange={cambiar}
                name="anios-visibles-de-cuotas"
            />
        </section>
    )
}
