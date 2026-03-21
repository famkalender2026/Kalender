import { supabase } from '@/lib/supabase'

export async function createProfileIfNotExists(userId: string, email: string) {
  // Prüfen, ob Profil schon existiert
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .single()

  if (existing) return

  // Profil erstellen (Name aus E-Mail-Vorname)
  const name = email.split('@')[0] // z.B. "arina" aus "arina@email.de"
  
  await supabase.from('profiles').insert({
    id: userId,
    name: name,
    email: email,
  })
}