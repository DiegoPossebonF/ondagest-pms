'use client'
import { searchGuestName } from '@/app/actions/guest/actions'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { FormControl } from '@/components/ui/form'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { Guest } from '@prisma/client'
import { IconUserPlus } from '@tabler/icons-react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useState,
} from 'react'
import { LoadingSpinner } from '../LoadingSpinner'

interface GuestComboboxProps {
  selectedGuestName: string | null
  setSelectedGuestName: Dispatch<SetStateAction<string | null>>
  onChange: (value: string) => void
  disabled?: boolean
}

export function GuestCombobox({
  selectedGuestName,
  setSelectedGuestName,
  onChange,
  disabled,
}: GuestComboboxProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [guests, setGuests] = useState<Guest[] | null>([])

  useEffect(() => {
    if (!searchValue && !selectedGuestName) {
      onChange('')
      setSelectedGuestName(null)
      setGuests([])
      setLoading(false)
      return
    }

    if (searchValue.length < 3) {
      setGuests([])
      setLoading(false)
      return
    }

    setLoading(true)
    // Debounce para não disparar uma server action a cada tecla digitada.
    const handler = setTimeout(async () => {
      const data = await searchGuestName(searchValue)
      setGuests(data)
      setLoading(false)
    }, 300)

    return () => clearTimeout(handler)
  }, [searchValue, onChange, setSelectedGuestName, selectedGuestName])

  return (
    <div className="flex flex-row items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              // biome-ignore lint/a11y/useSemanticElements: <explanation>
              role="combobox"
              className={cn(
                ' w-full justify-between bg-popover',
                !selectedGuestName && 'text-muted-foreground'
              )}
              size={'sm'}
              disabled={disabled}
            >
              {selectedGuestName ? selectedGuestName : 'Selecione o hóspede...'}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Procurar hóspede..."
              className="h-9"
              value={searchValue}
              onValueChange={value => {
                setSearchValue(value)
              }}
            />
            <CommandList>
              <CommandEmpty>
                {searchValue.length > 2 ? (
                  loading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <div className="px-4">
                      <p>Nenhum hóspede encontrado.</p>
                      <span className="font-bold">
                        {' '}
                        Crie um novo clicando no botão ao lado.
                      </span>
                    </div>
                  )
                ) : (
                  'Minimo 3 caracteres para buscar.'
                )}
              </CommandEmpty>
              <CommandGroup>
                {guests?.map(guest => (
                  <CommandItem
                    className="form-sm"
                    value={guest.name}
                    key={guest.id}
                    onSelect={() => {
                      onChange(guest.id)
                      setSelectedGuestName(guest.name)
                      setOpen(false)
                    }}
                  >
                    {guest.name}
                    <Check
                      className={cn(
                        'ml-auto',
                        guest.name === selectedGuestName
                          ? 'opacity-100'
                          : 'opacity-0'
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/** Button to create new guest */}
      {guests && guests.length < 1 && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={e => {
            e.preventDefault()
            e.stopPropagation()
            router.push('/guests/new')
          }}
        >
          <IconUserPlus className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}
