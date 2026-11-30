'use server'

import { auth } from '@/lib/auth'
import db from '@/lib/db'
import { Prisma } from '@prisma/client'

// Models que possuem a coluna organizationId (fonte: prisma/schema.prisma)
const tenantModels = new Set(
  Prisma.dmmf.datamodel.models
    .filter(model => model.fields.some(field => field.name === 'organizationId'))
    .map(model => model.name)
)

// Operações de relação não escopadas automaticamente pelo tenant
const nestedWriteKeys = new Set([
  'create',
  'createMany',
  'connect',
  'connectOrCreate',
  'update',
  'upsert',
  'delete',
  'deleteMany',
  'disconnect',
  'set',
])

// biome-ignore lint/suspicious/noExplicitAny: <args variam por model/operação>
type QueryArgs = any

function assertTenantModel(model: string) {
  if (!tenantModels.has(model)) {
    throw new Error(
      `dbWithTenant não suporta o model "${model}" (sem organizationId). Use o client global com escopo explícito.`
    )
  }
}

function assertNoNestedWrites(value: unknown, path = 'data'): void {
  if (!value || typeof value !== 'object') return

  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      assertNoNestedWrites(item, `${path}[${index}]`)
    )
    return
  }

  for (const [key, child] of Object.entries(value)) {
    if (nestedWriteKeys.has(key)) {
      throw new Error(
        `dbWithTenant não suporta escrita aninhada (${path}.${key}). Use operações separadas e valide as relações manualmente.`
      )
    }

    assertNoNestedWrites(child, `${path}.${key}`)
  }
}

// Monta um client Prisma estendido com escopo fixo numa organização.
// O escopo é imutável (closures), então o client pode ser cacheado por
// organização — evita recriar o proxy `$extends` a cada server action
// (antes era recriado em toda chamada, inclusive dentro de loops).
function buildTenantClient(organizationId: string) {
  const withOrgInWhere = (args: QueryArgs) => ({
    ...args,
    where: {
      ...args.where,
      organizationId,
    },
  })

  const withOrgInData = (args: QueryArgs) => ({
    ...args,
    data: {
      ...args.data,
      organizationId,
    },
  })

  const withOrgInWhereAndData = (args: QueryArgs) => ({
    ...args,
    where: {
      ...args.where,
      organizationId,
    },
    data: {
      ...args.data,
      organizationId,
    },
  })

  return db.$extends({
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }) {
          assertTenantModel(model)

          // `query` é tipado pela união de todos os models/operações; o cast é
          // necessário porque os args são montados dinamicamente.
          const runQuery = query as unknown as (
            args: QueryArgs
          ) => ReturnType<typeof query>

          switch (operation) {
            // Leituras e deletes → filtro por organização
            case 'findMany':
            case 'findFirst':
            case 'findUnique':
            case 'findUniqueOrThrow':
            case 'findFirstOrThrow':
            case 'count':
            case 'aggregate':
            case 'groupBy':
            case 'delete':
            case 'deleteMany':
              return runQuery(withOrgInWhere(args))

            // Criação → injeta organização
            case 'create':
              assertNoNestedWrites(args.data)
              return runQuery(withOrgInData(args))

            case 'createMany':
            case 'createManyAndReturn': {
              const data = Array.isArray(args.data) ? args.data : [args.data]
              for (const item of data) {
                assertNoNestedWrites(item)
              }
              return runQuery({
                ...args,
                data: data.map(item => ({ ...item, organizationId })),
              })
            }

            // Atualização → filtra pela organização e não permite movê-la
            case 'update':
            case 'updateMany':
            case 'updateManyAndReturn':
              assertNoNestedWrites(args.data)
              return runQuery(withOrgInWhereAndData(args))

            case 'upsert':
              assertNoNestedWrites(args.create)
              assertNoNestedWrites(args.update)
              return runQuery({
                ...args,
                where: {
                  ...args.where,
                  organizationId,
                },
                create: {
                  ...args.create,
                  organizationId,
                },
                update: {
                  ...args.update,
                  organizationId,
                },
              })

            default:
              throw new Error(
                `dbWithTenant não suporta a operação "${operation}" no model "${model}".`
              )
          }
        },
      },
    },
  })
}

// Cache por organização. O número de organizações é limitado (PMS multi-tenant)
// e cada client estendido é um proxy leve — não abre conexão própria.
const tenantClientCache = new Map<
  string,
  ReturnType<typeof buildTenantClient>
>()

export default async function dbWithTenant() {
  const session = await auth()
  if (!session?.user) return { db: null, organizationId: null, error: 'Sessão inválida!' }
  if (!session.user.organizationId)
    return { db: null, organizationId: null, error: 'Usuário sem organização!' }

  const organizationId = session.user.organizationId

  let client = tenantClientCache.get(organizationId)
  if (!client) {
    client = buildTenantClient(organizationId)
    tenantClientCache.set(organizationId, client)
  }

  return { db: client, organizationId, error: null }
}
