import { useCallback, useEffect, useRef, useState } from 'react'

import LocationPicker from '../../../../features/relief-request/components/map/LocationPicker'
import {
  geocodeGeoapifySearch,
  isGeoapifyConfigured,
  searchGeoapifyAutocomplete,
} from '../../../../features/relief-request/utils/geoapifyAddress'
import { hasValidIncidentCoordinates } from '../../../../features/relief-request/utils/mapCoordinates'

/**
 * Địa chỉ + gợi ý Geoapify + ghim tọa độ + bản đồ Leaflet (cùng luồng với Step2Situation yêu cầu cứu trợ).
 */
export default function StagingPointAddressMapSection({
  addressText,
  lat,
  lng,
  errorAddress = '',
  errorLocation = '',
  onAddressChange,
  onPickCoordinates,
  onUseCurrentLocation,
}) {
  const latNum = Number(String(lat ?? '').trim() || NaN)
  const lngNum = Number(String(lng ?? '').trim() || NaN)
  const hasLocation = hasValidIncidentCoordinates(lat, lng)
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
    onPickCoordinates(Number(s.lat).toFixed(7), Number(s.lng).toFixed(7), { addressText: s.label })
    setSelectedAddressLabel(String(s.label || '').trim())
    setAddressSuggestions([])
    setSuggestionIndex(-1)
    setGeocodeMessage('Đã chọn từ gợi ý. Có thể chỉnh trên bản đồ nếu cần.')
  }, [onPickCoordinates])

  useEffect(() => {
    return () => {
      suggestAbortRef.current?.abort()
      if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
      if (blurCloseTimerRef.current) window.clearTimeout(blurCloseTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const q = String(addressText || '').trim()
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
        biasLat: hasLocation ? latNum : undefined,
        biasLng: hasLocation ? lngNum : undefined,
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
  }, [addressText, hasLocation, latNum, lngNum, selectedAddressLabel])

  async function handleGeocodeFromAddress() {
    const addr = String(addressText || '').trim()
    setGeocodeMessage('')
    if (addr.length < 3) {
      setGeocodeMessage('Nhập ít nhất vài ký tự địa chỉ rồi thử lại.')
      return
    }
    if (!isGeoapifyConfigured()) {
      setGeocodeMessage('Chưa cấu hình VITE_GEOAPIFY_API_KEY — không thể tìm/ghim địa chỉ qua Geoapify.')
      return
    }
    setGeocodeLoading(true)
    try {
      const point = await geocodeGeoapifySearch(addr, {
        biasLat: hasLocation ? latNum : undefined,
        biasLng: hasLocation ? lngNum : undefined,
      })
      if (!point) {
        setGeocodeMessage('Không tìm thấy vị trí. Thử ghi rõ hơn: xã/phường, huyện, tỉnh.')
        return
      }
      onPickCoordinates(Number(point.lat).toFixed(7), Number(point.lng).toFixed(7), {
        addressText: point.formatted,
      })
      setSelectedAddressLabel(String(point.formatted || '').trim())
      setGeocodeMessage('Đã ghim vị trí theo địa chỉ. Có thể kéo chỉnh trên bản đồ nếu cần.')
    } catch {
      setGeocodeMessage('Lỗi kết nối khi tìm vị trí. Kiểm tra mạng và thử lại.')
    } finally {
      setGeocodeLoading(false)
    }
  }

  const handleMapPick = useCallback((nextLat, nextLng) => {
    onPickCoordinates(nextLat, nextLng)
  }, [onPickCoordinates])

  const invalidAddress = Boolean(errorAddress)
  const listboxId = 'sp-staging-point-address-listbox'

  return (
    <>
      <label className="cm-field sp-full">
        <span className="cm-field-label">Địa chỉ *</span>
        <div className="sp-address-suggest-wrap">
          <input
            className={`cm-input${invalidAddress ? ' cm-input-invalid' : ''}`}
            value={addressText}
            autoComplete="off"
            role="combobox"
            aria-expanded={addressSuggestions.length > 0 || suggestLoading}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-invalid={invalidAddress}
            onChange={(e) => {
              setGeocodeMessage('')
              setSelectedAddressLabel('')
              onAddressChange(e.target.value)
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
            <ul id={listboxId} className="sp-address-suggest-list" role="listbox" aria-label="Gợi ý địa chỉ">
              {suggestLoading && addressSuggestions.length === 0 ? (
                <li className="sp-address-suggest-item" role="presentation">
                  <i className="fa-solid fa-spinner fa-spin" aria-hidden />
                  {' '}Đang tìm gợi ý…
                </li>
              ) : null}
              {addressSuggestions.map((s, i) => (
                <li
                  key={s.id}
                  role="option"
                  aria-selected={i === suggestionIndex}
                  className={`sp-address-suggest-item ${i === suggestionIndex ? 'is-active' : ''}`}
                  onMouseDown={(ev) => {
                    ev.preventDefault()
                    applySuggestion(s)
                  }}
                >
                  <i className="fa-solid fa-location-dot" aria-hidden />
                  <span className="sp-address-suggest-text">
                    <span className="sp-address-suggest-title">{s.label}</span>
                    {s.sublabel ? <span className="sp-address-suggest-sublabel">{s.sublabel}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="sp-location-btn-row">
          <button type="button" className="btn btn-light" disabled={geocodeLoading} onClick={handleGeocodeFromAddress}>
            <i className="fa-solid fa-magnifying-glass-location" />
            {' '}
            {geocodeLoading ? 'Đang tìm…' : 'Ghim địa chỉ lên bản đồ'}
          </button>
          <button type="button" className="btn btn-light" onClick={onUseCurrentLocation}>
            <i className="fa-solid fa-location-crosshairs" />
            {' '}
            Lấy vị trí hiện tại
          </button>
        </div>
        {geocodeMessage ? (
          <p className={`sp-sub${geocodeMessage.startsWith('Đã') ? '' : ' sp-geocode-warn'}`} style={{ marginTop: 6 }}>
            {geocodeMessage}
          </p>
        ) : null}
        {errorAddress ? <span className="cm-field-error-text" role="alert">{errorAddress}</span> : null}
      </label>

      <label className="cm-field sp-full">
        <span className="cm-field-label">Bản đồ — chọn điểm để tinh chỉnh</span>
        <div className="sp-map-picker-wrap">
          <LocationPicker lat={hasLocation ? latNum : null} lng={hasLocation ? lngNum : null} onPick={handleMapPick} />
        </div>
        {hasLocation ? (
          <p className="sp-sub sp-coords-inline">
            Tọa độ:
            {' '}
            <strong>{latNum.toFixed(7)}, {lngNum.toFixed(7)}</strong>
          </p>
        ) : (
          <p className="sp-sub">Chưa có tọa độ — dùng gợi ý địa chỉ, nút ghim, hoặc bấm trên bản đồ.</p>
        )}
        {errorLocation ? <span className="cm-field-error-text" role="alert">{errorLocation}</span> : null}
      </label>
    </>
  )
}
