import dayjs from '@/lib/dayjs'
import type { BookingStatus } from '@prisma/client'
import dbWithTenant from '../utils/dbWithTenant'

type TenantDb = NonNullable<Awaited<ReturnType<typeof dbWithTenant>>['db']>

// Campos mínimos necessários para calcular o status de uma reserva. Definido
// de forma estrutural para aceitar qualquer variante de `include` (ex.: com
// `payments` ordenado) usada nas ações.
interface StatusComputableBooking {
  id: number
  status: BookingStatus
  startDate: Date
  endDate: Date
  payments: { amount: number }[]
}

/**
 * Calcula (sem efeitos colaterais) o status que a reserva deve ter agora,
 * com base na data atual, no histórico de pagamentos e no status vigente.
 */
export function computeBookingStatus<T extends StatusComputableBooking>(
  booking: T
): BookingStatus {
  const today = dayjs().utc()
  let newStatus = booking.status
  const totalPaid = booking.payments.reduce((acc, p) => acc + p.amount, 0)
  const startDate = dayjs(booking.startDate).utc()

  if (
    booking.status === 'CONFIRMED' &&
    dayjs(booking.startDate).isSameOrBefore(today, 'day')
  ) {
    newStatus = 'CHECKED_IN'
  } else if (
    booking.status === 'IN_PROGRESS' &&
    dayjs(booking.endDate).isSameOrBefore(today, 'day')
  ) {
    newStatus = 'CHECKED_OUT'
  } else if (
    booking.status === 'CHECKED_OUT' &&
    dayjs(booking.endDate).isAfter(today, 'day')
  ) {
    newStatus = 'IN_PROGRESS'
  }

  if (totalPaid === 0 && dayjs().isBefore(startDate)) {
    // Volta para PENDING
    newStatus = 'PENDING'
  }

  return newStatus
}

/**
 * Aplica as mudanças de status em lote (1 `updateMany` por status-alvo),
 * evitando N updates individuais (N+1). Retorna as reservas com o status
 * já corrigido em memória — sem re-`include` pesado.
 */
export async function applyBookingStatusUpdates<T extends StatusComputableBooking>(
  db: TenantDb,
  bookings: T[]
): Promise<T[]> {
  const changes = new Map<number, BookingStatus>()

  for (const booking of bookings) {
    const newStatus = computeBookingStatus(booking)
    if (newStatus !== booking.status) changes.set(booking.id, newStatus)
  }

  if (changes.size > 0) {
    const byStatus = new Map<BookingStatus, number[]>()
    for (const [id, status] of changes) {
      const ids = byStatus.get(status) ?? []
      ids.push(id)
      byStatus.set(status, ids)
    }

    await Promise.all(
      Array.from(byStatus.entries()).map(([status, ids]) =>
        db.booking.updateMany({
          where: { id: { in: ids } },
          data: { status },
        })
      )
    )
  }

  if (changes.size === 0) return bookings

  return bookings.map(booking => {
    const status = changes.get(booking.id)
    return status ? { ...booking, status } : booking
  })
}

/**
 * Atualização individual (para callers que operam uma única reserva).
 * Aceita um `db` já escopado para evitar re-autenticação / novo client.
 */
export async function updateBookingStatusIfNeeded<T extends StatusComputableBooking>(
  booking: T,
  db?: TenantDb
): Promise<T> {
  const newStatus = computeBookingStatus(booking)
  if (newStatus === booking.status) return booking

  const scopedDb = db ?? (await dbWithTenant()).db
  if (!scopedDb) return booking

  await scopedDb.booking.update({
    where: { id: booking.id },
    data: { status: newStatus },
  })

  return { ...booking, status: newStatus }
}
