'use server'
import db from '@/lib/db'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { optimizeImageWithSharp } from '@/utils/optimizeImageWithSharp'
import { revalidatePath } from 'next/cache'
import { getSessionUser } from '../utils/get-session-user'

export async function updateOrganizationLogo(file: File) {
  const sessionUser = await getSessionUser()
  const organizationId = sessionUser?.organizationId
  if (!sessionUser || !organizationId) {
    return { error: 'Usuário sem organização.' }
  }

  if (sessionUser.role !== 'ADMIN' && sessionUser.role !== 'OWNER') {
    return { error: 'Usuário sem permissão!' }
  }

  try {
    if (file.type !== 'image/png' && file.type !== 'image/jpeg')
      return { error: 'Formato inválido (apenas PNG ou JPEG).' }

    const path = `logos/${organizationId}.${file.type.split('/')[1]}`

    // 🔸 Tenta remover o logo anterior
    await supabaseAdmin.storage.from('public-media').remove([path])

    const buffer = Buffer.from(await file.arrayBuffer())

    const optimizedBuffer = await optimizeImageWithSharp(buffer, {
      width: 500,
      height: 500,
      format: file.type.split('/')[1] as 'jpeg' | 'png',
      quality: 70,
      crop: true, // 🔹 corta centralizado para quadrado fixo
    })

    // 🔸 Tenta fazer o upload
    const { data, error: uploadError } = await supabaseAdmin.storage
      .from('public-media')
      .upload(path, optimizedBuffer, {
        upsert: false,
        contentType: file.type,
        cacheControl: '3600',
      })

    if (uploadError || !data) {
      console.error('Erro ao fazer upload do novo logotipo:', uploadError)
      return { error: 'Erro ao fazer upload do novo logotipo.' }
    }

    // 🔸 Gera URL com versionamento para forçar cache refresh
    const publicUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/public-media/${path}?v=${Date.now()}`

    // 🔸 Atualiza no banco de dados usando o organizationId da sessão
    await db.organization.update({
      where: { id: organizationId },
      data: { logoUrl: publicUrl },
    })

    revalidatePath('/', 'layout') // o logo aparece no sidebar de todas as páginas
    return { success: true, url: publicUrl }
  } catch (err) {
    console.error('Erro ao atualizar logo da organização:', err)
    return { error: 'Erro inesperado ao atualizar o logotipo.' }
  }
}
