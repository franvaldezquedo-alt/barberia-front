/** Abre un chat con el texto escrito. `numero` lleva código de país, sin +. */
export const enlaceChat = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`

/** Igual, pero la persona elige a quién enviarlo. */
export const enlaceCompartir = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`

/** Enlace público donde los clientes reservan en una barbería. */
export const enlaceReservas = (slug: string) => `${window.location.href.split('#')[0]}#/b/${slug}`
