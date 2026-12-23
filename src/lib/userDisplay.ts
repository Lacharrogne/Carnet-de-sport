import type { User } from '@supabase/supabase-js'

type UserMetadata = {
  display_name?: string
  full_name?: string
  name?: string
  avatar_url?: string
  avatar_path?: string
  picture?: string
}

export function getUserMetadata(user: User | null): UserMetadata {
  return (user?.user_metadata ?? {}) as UserMetadata
}

export function getUserDisplayName(user: User | null) {
  const metadata = getUserMetadata(user)

  return (
    metadata.display_name ||
    metadata.full_name ||
    metadata.name ||
    user?.email?.split('@')[0] ||
    'Sportif'
  )
}

export function getUserAvatarUrl(user: User | null) {
  const metadata = getUserMetadata(user)

  return metadata.avatar_url || metadata.picture || ''
}
