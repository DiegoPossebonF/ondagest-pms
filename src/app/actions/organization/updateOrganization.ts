// src/actions/booking.ts

'use server'
import db from '@/lib/db'
import {
  type OrganizationSchema,
  organizationSchema,
} from '@/schemas/organization-schema'
import { revalidatePath } from 'next/cache'
import { getSessionUser } from '../utils/get-session-user'
import { isUniqueConstraintError } from '../utils/unique-constraint'

export async function updateOrganization(data: OrganizationSchema) {
  const sessionUser = await getSessionUser()
  const organizationId = sessionUser?.organizationId

  if (!sessionUser || !organizationId) {
    return { error: 'Usuário sem organização!' }
  }

  if (sessionUser.role !== 'ADMIN' && sessionUser.role !== 'OWNER') {
    return { error: 'Usuário sem permissão!' }
  }

  const parsed = organizationSchema.safeParse(data)

  if (!parsed.success) {
    return {
      error: 'Dados inválidos',
      issues: parsed.error.flatten().fieldErrors,
    }
  }

  const organization = parsed.data
  let cpf = organization.cpf
  let cnpj = organization.cnpj

  // Verifica se é pessoa fisica ou juridica
  if (organization.isLegalEntity) {
    if (!organization.cnpj) {
      return { error: 'CNPJ obrigatório para pessoa jurídica!' }
    }

    cpf = undefined
    // Não pode ter organização com o mesmo CNPJ, verificar se existe outra organização com o mesmo CNPJ
    const existingOrganization = await db.organization.findFirst({
      where: { cnpj: organization.cnpj, id: { not: organizationId } },
    })

    if (existingOrganization) {
      return { error: 'Organização com o mesmo CNPJ já cadastrada!' }
    }
  } else {
    if (!organization.cpf) {
      return { error: 'CPF obrigatório para pessoa física!' }
    }

    cnpj = undefined

    // Não pode ter organização com o mesmo CPF, verificar se existe outra organização com o mesmo CPF
    const existingOrganization = await db.organization.findFirst({
      where: { cpf: organization.cpf, id: { not: organizationId } },
    })

    if (existingOrganization) {
      return { error: 'Organização com o mesmo CPF já cadastrada!' }
    }
  }

  try {
    const organizationCreated = await db.organization.update({
      where: { id: organizationId },
      data: {
        name: organization.name,
        cnpj: cnpj ?? null,
        cpf: cpf ?? null,
        website: organization.website,
        email: organization.email,
        facebook: organization.facebook,
        instagram: organization.instagram,
        phone: organization.phone,
        address: organization.address,
        city: organization.city,
        state: organization.state,
        zipCode: organization.zipCode,
        country: organization.country,
        rules: organization.rules,
        sharingMessageVoucher: organization.sharingMessageVoucher,
        sharingMessageReceipt: organization.sharingMessageReceipt,
        isSetupCompleted: true,
      },
    })

    revalidatePath('/settings/organization')
    return {
      success: 'Organização atualizada com sucesso!',
      data: organizationCreated,
    }
  } catch (error) {
    if (isUniqueConstraintError(error, ['cnpj'])) {
      return { error: 'Organização com o mesmo CNPJ já cadastrada!' }
    }
    if (isUniqueConstraintError(error, ['cpf'])) {
      return { error: 'Organização com o mesmo CPF já cadastrada!' }
    }
    console.error('#### Erro ao atualizar organização', error)
    return {
      error:
        'Erro ao atualizar organização - tente novamente ou contate o suporte!',
    }
  }
}
