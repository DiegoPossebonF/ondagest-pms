import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as {
  prisma: PrismaClient
}

// Com o pooler Supavisor (transaction mode, `pgbouncer=true`), a Prisma
// recomenda `connection_limit=1` para não saturar o pool em serverless.
// Injeta o parâmetro de forma idempotente caso ainda não esteja presente.
const databaseUrl = process.env.DATABASE_URL
const connectionLimitUrl =
  databaseUrl && !databaseUrl.includes('connection_limit')
    ? `${databaseUrl}${databaseUrl.includes('?') ? '&' : '?'}connection_limit=1`
    : undefined

const db =
  globalForPrisma.prisma ||
  new PrismaClient(
    connectionLimitUrl ? { datasourceUrl: connectionLimitUrl } : undefined
  )

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

export default db
