import { useState, useEffect, useRef, useCallback } from 'react'
import PropTypes from 'prop-types'
import LocationPicker from '../map/LocationPicker'
import {
  geocodeGeoapifySearch,
  isGeoapifyConfigured,
  searchGeoapifyAutocomplete,
} from '../../utils/geoapifyAddress'
import { hasValidIncidentCoordinates } from '../../utils/mapCoordinates'

const VULNERABLE_OPTIONS = [
  { value: 'tre_em', label: 'Trẻ em' },
  { value: 'nguoi_gia', label: 'Người cao tuổi' },
  { value: 'phu_nu_mang_thai', label: 'Phụ nữ mang thai' },
  { value: 'nguoi_khuyet_tat', label: 'Người khuyết tật' },
  { value: 'ho_ngheo', label: 'Hộ khó khăn' },
]

function Step2Situation({
  draft,
  errors,
  onChange,
  onToggleVulnerable,
  onUseCurrentLocation,
  onPickLocation,
  onBack,
  onNext,
}) {
  const safeErrors = errors || {}
  const lat = Number(String(draft.lat ?? '').trim() || NaN)
  const lng = Number(String(draft.lng ?? '').trim() || NaN)
  const hasLocation = hasValidIncidentCoordinates(draft.lat, draft.lng)
  const [geocodeLoading, setGeocodeLoading] = useState(false)
  const [geocodeMessage, setGeocodeMessage] = useState('')
  const [selectedAddressLabel, setSelectedAddressLabel] = useState('')
  const [addressSuggestions, setAddressSuggestions] = useState([])
  const [suggestionIndex, setSuggestionIndex] = useState(-1)
  const [suggestLoading, setSuggestLoading] = useState(false)
  const suggestAbortRef = useRef(null)
  const suggestDebounceRef = useRef(null)
  const blurCloseTimerRef = useRef(null)

  const applySuggestion = useCallback((s) => {
    if (!s) return
    onPickLocation(Number(s.lat).toFixed(7), Number(s.lng).toFixed(7), { addressText: s.label })
    setSelectedAddressLabel(String(s.label || '').trim())
    setAddressSuggestions([])
    setSuggestionIndex(-1)
    setGeocodeMessage('Đã chọn từ gợi ý. Có thể chỉnh trên bản đồ nếu cần.')
  }, [onPickLocation])

  useEffect(() => {
    return () => {
      suggestAbortRef.current?.abort()
      if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
      if (blurCloseTimerRef.current) window.clearTimeout(blurCloseTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const q = String(draft.addressText || '').trim()
    // Nếu đã có địa chỉ "đã chọn" + đã có tọa độ hợp lệ, không tiếp tục gợi ý nữa.
    if (hasLocation && selectedAddressLabel && q === selectedAddressLabel) {
      setAddressSuggestions([])
      setSuggestionIndex(-1)
      setSuggestLoading(false)
      return undefined
    }
    if (q.length < 3 || !isGeoapifyConfigured()) {
      setAddressSuggestions([])
      setSuggestionIndex(-1)
      setSuggestLoading(false)
      return undefined
    }

    if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
    suggestDebounceRef.current = window.setTimeout(() => {
      suggestAbortRef.current?.abort()
      const ac = new AbortController()
      suggestAbortRef.current = ac
      setAddressSuggestions([])
      setSuggestLoading(true)
      searchGeoapifyAutocomplete(q, {
        signal: ac.signal,
        limit: 8,
        biasLat: hasLocation ? lat : undefined,
        biasLng: hasLocation ? lng : undefined,
      })
        .then((list) => {
          if (!ac.signal.aborted) {
            setAddressSuggestions(list)
            setSuggestionIndex(-1)
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') setAddressSuggestions([])
        })
        .finally(() => {
          if (!ac.signal.aborted) setSuggestLoading(false)
        })
    }, 280)

    return () => {
      if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
    }
  }, [draft.addressText, hasLocation, lat, lng, selectedAddressLabel])

  async function handleGeocodeFromAddress() {
    const addr = String(draft.addressText || '').trim()
    setGeocodeMessage('')
    if (addr.length < 3) {
      setGeocodeMessage('Nhập ít nhất vài ký tự địa chỉ (thôn, xã, tỉnh…) rồi thử lại.')
      return
    }
    if (!isGeoapifyConfigured()) {
      setGeocodeMessage('Chưa cấu hình VITE_GEOAPIFY_API_KEY — không thể tìm/ghim địa chỉ qua Geoapify.')
      return
    }
    setGeocodeLoading(true)
    try {
      const point = await geocodeGeoapifySearch(addr, {
        biasLat: hasLocation ? lat : undefined,
        biasLng: hasLocation ? lng : undefined,
      })
      if (!point) {
        setGeocodeMessage('Không tìm thấy vị trí. Thử ghi rõ hơn: xã/phường, huyện, tỉnh.')
        return
      }
      onPickLocation(Number(point.lat).toFixed(7), Number(point.lng).toFixed(7), {
        addressText: point.formatted,
      })
      setSelectedAddressLabel(String(point.formatted || '').trim())
      setGeocodeMessage('Đã ghim vị trí theo địa chỉ. Bạn có thể kéo chỉnh trên bản đồ nếu cần.')
    } catch {
      setGeocodeMessage('Lỗi kết nối khi tìm vị trí. Kiểm tra mạng và thử lại.')
    } finally {
      setGeocodeLoading(false)
    }
  }

  return (
    <>
      <div className="rr-section-title">
        <h2>
          <i className="fa-solid fa-triangle-exclamation" /> Mô tả yêu cầu
        </h2>
      </div>

      <div className="rr-grid">
        <div className="rr-field">
          <label className={safeErrors.title ? 'rr-label-error' : ''}>Tiêu đề ngắn <span className="rr-required">*</span></label>
          <input className={safeErrors.title ? 'rr-input-error' : ''} value={draft.title} onChange={(e) => onChange('title', e.target.value)} placeholder="Ví dụ: Hỗ trợ 35 hộ dân bị sạt lở tại Trà Leng" />
          {safeErrors.title ? <div className="rr-error-text">Vui lòng nhập tiêu đề.</div> : null}
        </div>
        <div className="rr-field">
          <label>
            <i className="fa-solid fa-layer-group" /> Loại tình huống (tuỳ chọn)
          </label>
          <select value={draft.incidentType} onChange={(e) => onChange('incidentType', e.target.value)}>
            <option value="">Chọn loại tình huống</option>
            <option value="thien_tai">Thiên tai</option>
            <option value="lu_lut">Lũ lụt / ngập</option>
            <option value="sat_lo">Sạt lở</option>
            <option value="hoa_hoan">Hỏa hoạn</option>
            <option value="y_te">Y tế khẩn cấp</option>
            <option value="khac">Khác</option>
          </select>
        </div>
        <div className="rr-field full">
          <label>Mô tả tình trạng (tuỳ chọn)</label>
          <textarea value={draft.description} onChange={(e) => onChange('description', e.target.value)} placeholder="Hãy mô tả rõ: xảy ra khi nào, bao nhiêu hộ bị ảnh hưởng, đang thiếu gì..." />
          <div className="rr-help">{(draft.description || '').trim().length} ký tự</div>
        </div>
        <div className="rr-field">
          <label>
            <i className="fa-solid fa-signal" /> Mức độ khẩn cấp
          </label>
          <select value={draft.severity} onChange={(e) => onChange('severity', e.target.value)}>
            <option value="LOW">Thấp</option>
            <option value="MEDIUM">Vừa</option>
            <option value="HIGH">Cao</option>
            <option value="CRITICAL">Đặc biệt khẩn</option>
          </select>
        </div>
        <div className="rr-field">
          <label>
            <i className="fa-solid fa-users" /> Số người bị ảnh hưởng
          </label>
          <input type="number" min={1} value={draft.affectedPeople} onChange={(e) => onChange('affectedPeople', e.target.value)} placeholder="Ví dụ: 128" />
        </div>
        <div className="rr-field full">
          <label>Nhóm ưu tiên cần hỗ trợ</label>
          <div className="rr-chip-wrap">
            {VULNERABLE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`rr-chip ${draft.vulnerableGroups.includes(option.value) ? 'active' : ''}`}
                onClick={() => onToggleVulnerable(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rr-field">
          <label className={safeErrors.addressText ? 'rr-label-error' : ''}>
            <i className="fa-solid fa-location-dot" /> Địa chỉ hiện trường
            <span className="rr-required"> *</span>
          </label>
          <div className="rr-address-suggest-wrap">
            <input
              className={safeErrors.addressText ? 'rr-input-error' : ''}
              value={draft.addressText}
              autoComplete="off"
              role="combobox"
              aria-expanded={addressSuggestions.length > 0 || suggestLoading}
              aria-controls="rr-address-suggest-listbox"
              aria-autocomplete="list"
              onChange={(e) => {
                setGeocodeMessage('')
              setSelectedAddressLabel('')
                onChange('addressText', e.target.value)
              }}
              onFocus={() => {
                if (blurCloseTimerRef.current) window.clearTimeout(blurCloseTimerRef.current)
              }}
              onBlur={() => {
                blurCloseTimerRef.current = window.setTimeout(() => {
                  setAddressSuggestions([])
                  setSuggestionIndex(-1)
                }, 200)
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  if (!addressSuggestions.length) return
                  e.preventDefault()
                  setSuggestionIndex((i) => {
                    const next = i < 0 ? 0 : i + 1
                    return Math.min(addressSuggestions.length - 1, next)
                  })
                  return
                }
                if (e.key === 'ArrowUp') {
                  if (!addressSuggestions.length) return
                  e.preventDefault()
                  setSuggestionIndex((i) => Math.max(0, (i < 0 ? 0 : i) - 1))
                  return
                }
                if (e.key === 'Escape') {
                  setAddressSuggestions([])
                  setSuggestionIndex(-1)
                  return
                }
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (suggestionIndex >= 0 && addressSuggestions[suggestionIndex]) {
                    applySuggestion(addressSuggestions[suggestionIndex])
                  } else {
                    handleGeocodeFromAddress()
                  }
                }
              }}
              placeholder="Số nhà, đường, phường/xã, tỉnh — hoặc tìm theo tên địa danh"
            />
            {(suggestLoading || addressSuggestions.length > 0) ? (
              <ul
                id="rr-address-suggest-listbox"
                className="rr-address-suggest-list"
                role="listbox"
                aria-label="Gợi ý địa chỉ"
              >
                {suggestLoading && addressSuggestions.length === 0 ? (
                  <li className="rr-address-suggest-item" role="presentation">
                    <i className="fa-solid fa-spinner fa-spin" aria-hidden />
                    Đang tìm gợi ý…
                  </li>
                ) : null}
                {addressSuggestions.map((s, i) => (
                  <li
                    key={s.id}
                    role="option"
                    aria-selected={i === suggestionIndex}
                    className={`rr-address-suggest-item ${i === suggestionIndex ? 'is-active' : ''}`}
                    onMouseDown={(ev) => {
                      ev.preventDefault()
                      applySuggestion(s)
                    }}
                  >
                    <i className="fa-solid fa-location-dot" aria-hidden />
                    <span className="rr-address-suggest-text">
                      <span className="rr-address-suggest-title">{s.label}</span>
                      {s.sublabel ? <span className="rr-address-suggest-sublabel">{s.sublabel}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="rr-location-btn-row">
            <button className="rr-btn rr-btn-light" type="button" disabled={geocodeLoading} onClick={handleGeocodeFromAddress}>
              <i className="fa-solid fa-magnifying-glass-location" />{' '}
              {geocodeLoading ? 'Đang tìm…' : 'Ghim địa chỉ lên bản đồ'}
            </button>
            <button className="rr-btn rr-btn-light" type="button" onClick={onUseCurrentLocation}>
              <i className="fa-solid fa-location-crosshairs" /> Lấy vị trí hiện tại
            </button>
          </div>
          {geocodeMessage ? <div className={geocodeMessage.startsWith('Đã ghim') ? 'rr-help' : 'rr-error-text'} style={{ marginTop: 6 }}>{geocodeMessage}</div> : null}
          {safeErrors.addressText ? <div className="rr-error-text">Vui lòng nhập địa chỉ hiện trường.</div> : null}
        </div>
        <div className="rr-field">
          <label>
            <i className="fa-solid fa-route" /> Ghi chú đường đi
          </label>
          <input value={draft.locationNote} onChange={(e) => onChange('locationNote', e.target.value)} placeholder="Đường nhỏ, ngập sâu, gần trường học..." />
        </div>
        <div className="rr-field full">
          <label>
            <i className="fa-solid fa-map-location-dot" /> Bản đồ vị trí
          </label>
          <div className="rr-map-box">
            <LocationPicker lat={hasLocation ? lat : null} lng={hasLocation ? lng : null} onPick={onPickLocation} />
          </div>
          <div className="rr-help" style={{ marginTop: 10 }}>Bấm trên bản đồ để tinh chỉnh vị trí sau khi ghim hoặc lấy GPS.</div>
          {hasLocation ? (
            <div className="rr-help rr-coords-line">
              <span>Tọa độ đã chọn</span>
              <span className="rr-coords-line__val">
                {lat.toFixed(7)}, {lng.toFixed(7)}
              </span>
            </div>
          ) : null}
          {safeErrors.location ? (
            <div className="rr-error-text">Vui lòng ghim địa chỉ lên bản đồ, chọn điểm trên bản đồ, hoặc bấm &quot;Lấy vị trí hiện tại&quot;.</div>
          ) : null}
        </div>
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onBack}>
          <i className="fa-solid fa-arrow-left" /> Quay lại
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục: Nhu cầu
        </button>
      </div>
    </>
  )
}

Step2Situation.propTypes = {
  draft: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onToggleVulnerable: PropTypes.func.isRequired,
  onUseCurrentLocation: PropTypes.func.isRequired,
  onPickLocation: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

export default Step2Situation

