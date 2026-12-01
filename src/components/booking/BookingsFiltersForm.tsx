'use client'

import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { STATUS_LABELS, STATUS_PAYMENT_LABELS, cn } from '@/lib/utils'
import type { BookingStatus } from '@prisma/client'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarIcon, Check, ChevronsUpDown } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import type { Filters } from './BookingsFiltersProvider'

export function BookingsFiltersForm({
  filters,
  onChange,
}: {
  filters: Filters
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  onChange: (key: keyof Filters, value: any) => void
}) {
  const range: DateRange = {
    from: filters.startDate ?? undefined,
    to: filters.endDate ?? undefined,
  }

  const handleStatusChange = (status: string) => {
    const newStatuses = filters.status.includes(status as BookingStatus)
      ? filters.status.filter(s => s !== status)
      : [...filters.status, status]
    onChange('status', newStatuses)
  }

  return (
    <div className="flex flex-col md:flex-row flex-wrap gap-3 pb-4 z-50">
      <div className="flex flex-col w-full space-y-2">
        <Label htmlFor="id">Nº da reserva</Label>
        <Input
          name="id"
          type="number"
          placeholder="Buscar por Nº da reserva"
          value={filters.id}
          onChange={e => onChange('id', e.target.value)}
        />
      </div>

      <div className="flex flex-col w-full space-y-2">
        <Label htmlFor="guestName">Hóspede</Label>
        <Input
          name="guestName"
          placeholder="Buscar hóspede"
          value={filters.guestName}
          onChange={e => onChange('guestName', e.target.value)}
        />
      </div>

      <div className="flex flex-col w-full space-y-2">
        <Label htmlFor="unitName">Acomodação</Label>
        <Input
          name="unitName"
          placeholder="Buscar acomodação"
          value={filters.unitName}
          onChange={e => onChange('unitName', e.target.value)}
        />
      </div>

      {/* Filtro multi-select de status */}
      <div className="flex flex-col w-full space-y-2">
        <Label>Status da reserva</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              // biome-ignore lint/a11y/useSemanticElements: <explanation>
              role="combobox"
              size="sm"
              className="justify-between px-3 text-xs bg-popover"
            >
              {filters.status.length > 0
                ? `${filters.status.length} selecionado(s)`
                : 'Todos'}
              <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-60 p-2">
            <div className="flex flex-col gap-1 max-h-60 overflow-y-auto">
              {Object.entries(STATUS_LABELS).map(
                ([key, label]) =>
                  key !== 'NO_SHOW' &&
                  key !== 'CANCELLED' && (
                    <div
                      key={key}
                      className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-muted"
                    >
                      <Checkbox
                        id={`status-${key}`}
                        checked={filters.status.includes(key as BookingStatus)}
                        onCheckedChange={() => handleStatusChange(key)}
                      />
                      <label
                        htmlFor={`status-${key}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed"
                      >
                        {label}
                      </label>
                    </div>
                  )
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col w-full space-y-2">
        <Label htmlFor="payment">Pagamento</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="justify-between px-3 text-xs bg-popover"
            >
              {filters.paymentStatus || 'Todos'}
              <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-52 p-2">
            {Object.entries(STATUS_PAYMENT_LABELS).map(([key, label]) => (
              <Button
                key={key}
                variant="ghost"
                size="sm"
                className={cn(
                  'w-full justify-start',
                  filters.paymentStatus === key && 'font-bold text-primary'
                )}
                onClick={() => onChange('paymentStatus', key)}
              >
                {label}
                {filters.paymentStatus === key && (
                  <Check className="ml-auto h-4 w-4" />
                )}
              </Button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col w-full space-y-2">
        <Label htmlFor="period">Período</Label>
        <Popover>
          <PopoverTrigger asChild name="period">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                'flex items-center justify-between rounded-md border px-3 py-2 text-sm shadow-sm',
                !range.from && 'text-muted-foreground'
              )}
            >
              <span>
                {range.from
                  ? range.to
                    ? `${format(range.from, 'dd/MM/yyyy')} - ${format(range.to, 'dd/MM/yyyy')}`
                    : format(range.from, 'dd/MM/yyyy')
                  : 'Selecionar período'}
              </span>
              <CalendarIcon className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="range"
              locale={ptBR}
              captionLayout="dropdown"
              selected={range}
              onSelect={range => {
                onChange('startDate', range?.from ?? null)
                onChange('endDate', range?.to ?? null)
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
