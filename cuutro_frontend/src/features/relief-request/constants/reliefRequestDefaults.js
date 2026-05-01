export const RELIEF_STEPS = [
  { id: 1, title: 'Liên hệ', desc: 'Người gửi, OTP, công khai' },
  { id: 2, title: 'Tình huống', desc: 'Mô tả, khẩn cấp, vị trí' },
  { id: 3, title: 'Nhu cầu', desc: 'Tiền, hiện vật, tài sản' },
  { id: 4, title: 'Minh chứng', desc: 'Ảnh, video, tài liệu' },
  { id: 5, title: 'Xem lại', desc: 'Kiểm tra và gửi' },
]

export const RELIEF_DRAFT_KEY = 'relief_request_wizard_react_v1'

export const DEFAULT_DRAFT = {
  senderType: 'individual',
  requestSubmitterType: 'SELF',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  contactAddress: '',
  contactRole: '',
  contactNote: '',
  otpVerified: false,
  beneficiary: {
    kind: 'INDIVIDUAL',
    name: '',
    phone: '',
    addressText: '',
    affectedPeople: '',
    relation: '',
    note: '',
    isPrimary: true,
  },
  title: '',
  incidentType: '',
  description: '',
  severity: 'MEDIUM',
  affectedPeople: '',
  vulnerableGroups: [],
  addressText: '',
  locationNote: '',
  lat: '',
  lng: '',
  urgent: false,
  needs: [],
  evidence: {
    imageNames: [],
    docNames: [],
    note: '',
  },
}

