/**
 * Detecta erro de violação de constraint UNIQUE do Prisma (P2002).
 *
 * Usado nas server actions de organização e hóspede para transformar a exceção
 * de corrida (dois registros concorrentes) em mensagem amigável, além das
 * checagens prévias via `findFirst`.
 */
export function isUniqueConstraintError(
  error: unknown,
  fields: string[],
): boolean {
  if (!error || typeof error !== 'object') return false

  const code = (error as { code?: unknown }).code
  if (code !== 'P2002') return false

  const target = (error as { meta?: { target?: unknown } }).meta?.target
  const targets = Array.isArray(target)
    ? target.map(String)
    : [String(target)]

  return fields.some(field => targets.includes(field))
}
