import type { Prisma } from '@prisma/client'

export type BookingAllIncludes = Prisma.BookingGetPayload<{
  include: {
    guest: true
    unit: {
      include: { type: { include: { rates: { include: { type: true } } } } }
    }
    payments: true
    services: true
    discounts: true
    rate: { include: { type: true } }
  }
}>

// Campos mínimos exibidos na listagem de reservas (getBookings). Evita trazer
// unit.type.rates.type / rate.type / payments / services / discounts que a
// lista não usa (reduz joins e payload serializado).
export type BookingListItem = Prisma.BookingGetPayload<{
  select: {
    id: true
    number: true
    startDate: true
    endDate: true
    numberOfPeople: true
    status: true
    paymentStatus: true
    totalAmount: true
    guest: { select: { name: true } }
    unit: { select: { name: true } }
  }
}>
