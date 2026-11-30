import { getBookings } from '@/app/actions/booking/actions'
import {
  BookingsFiltersProvider,
  type BookingsInitialData,
} from '@/components/booking/BookingsFiltersProvider'

export default async function BookingsLayout({
  children,
}: { children: React.ReactNode }) {
  // Busca inicial server-side (SSR): elimina o round trip + cold start da
  // server action disparada pelo cliente no mount. Filtros/sort padrão iguais
  // aos do BookingsFiltersProvider.
  let initialData: BookingsInitialData = null

  try {
    const result = await getBookings({
      page: 1,
      perPage: 10,
      sortKey: 'startDate',
      sortDirection: 'asc',
      filters: {
        status: [
          'PENDING',
          'CONFIRMED',
          'CHECKED_IN',
          'CHECKED_OUT',
          'IN_PROGRESS',
        ],
      },
    })

    if (result.data) {
      initialData = {
        bookings: result.data.bookings,
        totalPages: result.data.totalPages,
      }
    }
  } catch {
    // Fallback: o provider faz o fetch no cliente normalmente.
    initialData = null
  }

  return (
    <BookingsFiltersProvider initialData={initialData}>
      {children}
    </BookingsFiltersProvider>
  )
}
