import { DEFAULT_DRAFT, RELIEF_DRAFT_KEY } from '../constants/reliefRequestDefaults'

export function readReliefDraft() {
  try {
    const raw = localStorage.getItem(RELIEF_DRAFT_KEY)
    if (!raw) return { ...DEFAULT_DRAFT }
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_DRAFT,
      ...parsed,
      beneficiary: {
        ...DEFAULT_DRAFT.beneficiary,
        ...(parsed?.beneficiary || {}),
      },
      evidence: {
        ...DEFAULT_DRAFT.evidence,
        ...(parsed?.evidence || {}),
      },
      needs: Array.isArray(parsed?.needs) ? parsed.needs : [],
    }
  } catch {
    return { ...DEFAULT_DRAFT }
  }
}

export function writeReliefDraft(nextDraft) {
  localStorage.setItem(RELIEF_DRAFT_KEY, JSON.stringify(nextDraft))
}

export function clearReliefDraft() {
  localStorage.removeItem(RELIEF_DRAFT_KEY)
}

