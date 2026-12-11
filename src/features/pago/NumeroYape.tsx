import { BotonCopiar } from '@/shared/ui/BotonCopiar'

export function NumeroYape({ numero, titular }: { numero: string; titular: string }) {
  return (
    <div className="rounded-2xl bg-[#6f2c86] p-5 text-center text-white">
      <p className="my-1 text-3xl font-extrabold tracking-wide tabular-nums select-all">{numero}</p>
      <p className="mb-4 text-sm">A nombre de {titular}</p>
      <BotonCopiar texto={numero.replace(/\s/g, '')} etiqueta="Copiar número" />
    </div>
  )
}
