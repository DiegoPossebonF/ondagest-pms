import db from '@/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  // Senha configurável via env; fallback para a senha de desenvolvimento
  // documentada no AGENTS.md (nunca usar em produção).
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'OndagestDev2026!'
  const passwordHash = await bcrypt.hash(password, 10)

  // Cria a organização e, em seguida, o usuário dono (OWNER) já vinculado.
  const organization = await db.organization.create({
    data: {
      name: 'Minha Pousada Inicial',
      email: 'contato@pousada.com',
      phone: '(11) 98765-4321',
      address: 'Rua Principal, 123',
      city: 'Cidade Exemplo',
      state: 'SP',
      zipCode: '12345-678',
      country: 'Brasil',
      cpf: null,
      cnpj: '12.345.678/0001-99',
      logoUrl: '',
      sharingMessageVoucher: '📎 Acesse seu voucher aqui: [LINK]',
      sharingMessageReceipt: '📎 Acesse seu recibo aqui: [LINK]',
      isSetupCompleted: false,
    },
  })

  await db.user.create({
    data: {
      name: 'Admin',
      email: 'admin@ondagest.com',
      password: passwordHash,
      role: 'OWNER',
      emailVerified: new Date(),
      organizationId: organization.id,
    },
  })

  console.log('Seed concluído com sucesso!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
