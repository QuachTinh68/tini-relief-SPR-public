import avt1 from '../../../assets/images/avatars/user_avt/avt1.jpg'
import avt2 from '../../../assets/images/avatars/user_avt/avt2.jpg'
import avt3 from '../../../assets/images/avatars/user_avt/avt3.jpg'
import avt4 from '../../../assets/images/avatars/user_avt/avt4.jpg'
import avt5 from '../../../assets/images/avatars/user_avt/avt5.jpg'

const AVATAR_MAP_STORAGE_KEY = 'tini_user_default_avatar_map_v1'
const DEFAULT_AVATARS = [avt1, avt2, avt3, avt4, avt5]

function resolveOwnerKey(user) {
  if (!user) return null
  const id = user.id ?? user.userId
  const email = user.email
  const phone = user.phone
  return id || email || phone || null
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
  const ownerKey = resolveOwnerKey(user)
  if (!ownerKey) return DEFAULT_AVATARS[0]

  const avatarMap = readAvatarMap()
  const currentIndex = avatarMap[ownerKey]
  if (Number.isInteger(currentIndex) && currentIndex >= 0 && currentIndex < DEFAULT_AVATARS.length) {
    return DEFAULT_AVATARS[currentIndex]
  }

  const randomIndex = Math.floor(Math.random() * DEFAULT_AVATARS.length)
  const nextMap = { ...avatarMap, [ownerKey]: randomIndex }
  writeAvatarMap(nextMap)
  return DEFAULT_AVATARS[randomIndex]
}

