export function Hero({ nombre }: { nombre: string }) {
  return (
    <div className="relative mb-10 overflow-hidden rounded-3xl border border-musgo bg-radial-[at_80%_0%] from-musgo to-pino to-70% px-6 py-10 sm:px-10 sm:py-14">
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 w-4 bg-[repeating-linear-gradient(-45deg,#b5463c_0_12px,#efeee6_12px_24px,#35648c_24px_36px,#efeee6_36px_48px)] sm:right-12 sm:w-6"
      />
      <p className="mb-2 pr-6 font-bold text-laton-claro">{nombre}</p>
      <h1 className="max-w-xl pr-6 font-display text-4xl leading-tight text-balance sm:text-5xl">
        Tu silla te espera.
      </h1>
      <p className="mt-3 max-w-md pr-6 text-niebla">
        Elige el servicio, tu barbero y la hora. Reservar toma menos de un minuto y no necesitas cuenta.
      </p>
    </div>
  )
}
