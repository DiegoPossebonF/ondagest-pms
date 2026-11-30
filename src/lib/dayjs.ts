import dayjs from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import 'dayjs/locale/pt-br'

// Habilita plugins
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(isBetween)
dayjs.extend(isSameOrBefore)
dayjs.extend(isSameOrAfter)

// Configura locale e fuso horário padrão
dayjs.locale('pt-br')
dayjs.tz.setDefault('America/Sao_Paulo')

/**
 * Retorna a data normalizada para o início do dia (00:00) no fuso
 * America/Sao_Paulo, independente do fuso do servidor.
 *
 * Usado nas verificações de disponibilidade (overlap) para que as
 * comparações sejam consistentes com as datas gravadas no banco
 * (que são meia-noite de São Paulo).
 */
export function startOfDay(date: Date): Date {
  return dayjs(date).tz('America/Sao_Paulo').startOf('day').toDate()
}

export default dayjs
