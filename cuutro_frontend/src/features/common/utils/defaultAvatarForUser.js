import avt1 from '../../../assets/images/avatars/user_avt/avt1.jpg'
import avt2 from '../../../assets/images/avatars/user_avt/avt2.jpg'
import avt3 from '../../../assets/images/avatars/user_avt/avt3.jpg'
import avt4 from '../../../assets/images/avatars/user_avt/avt4.jpg'
import avt5 from '../../../assets/images/avatars/user_avt/avt5.jpg'

const AVATAR_MAP_STORAGE_KEY = 'tini_user_default_avatar_map_v1'
const DEFAULT_AVATARS = [avt1, avt2, avt3, avt4, avt5]

function clean(value) {
  const raw = String(value || '').trim()
  return raw || null
}

function resolveOwnerKeys(user) {
  if (!user) return null
  const id = clean(user.id ?? user.userId)
  const email = clean(user.email)?.toLowerCase()
  const phone = clean(user.phone)
  const fullName = clean(user.fullName ?? user.name)
  const keys = [
    id ? `id:${id}` : null,
    email ? `email:${email}` : null,
    phone ? `phone:${phone}` : null,
    fullName ? `name:${fullName.toLowerCase()}` : null,
  ].filter(Boolean)
  return keys.length ? keys : null
}

function readAvatarMap() {
  try {
    const raw = localStorage.getItem(AVATAR_MAP_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeAvatarMap(nextMap) {
  try {
    localStorage.setItem(AVATAR_MAP_STORAGE_KEY, JSON.stringify(nextMap))
  } catch {
    // ignore storage errors (private mode/quota)
  }
}

export function getDefaultAvatarForUser(user) {
  const ownerKeys = resolveOwnerKeys(user)
  if (!ownerKeys) return DEFAULT_AVATARS[0]

  const avatarMap = readAvatarMap()
  const existingKey = ownerKeys.find((key) => Number.isInteger(avatarMap[key]))
  if (existingKey) {
    const currentIndex = avatarMap[existingKey]
    // Migrate alias keys so one account always keeps same avatar
    const nextMap = { ...avatarMap }
    ownerKeys.forEach((key) => { nextMap[key] = currentIndex })
    if (JSON.stringify(nextMap) !== JSON.stringify(avatarMap)) writeAvatarMap(nextMap)
    return DEFAULT_AVATARS[currentIndex]
  }

  const randomIndex = Math.floor(Math.random() * DEFAULT_AVATARS.length)
  const nextMap = { ...avatarMap }
  ownerKeys.forEach((key) => { nextMap[key] = randomIndex })
  writeAvatarMap(nextMap)
  return DEFAULT_AVATARS[randomIndex]
}

