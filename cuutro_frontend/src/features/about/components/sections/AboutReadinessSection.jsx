import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'

import { METRIC_LABELS, READINESS_CHECKLIST, READINESS_METRIC_VALUES } from '../../data/aboutContent'
import useCounterAnimation from '../../hooks/useCounterAnimation'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutMetricCounter from '../ui/AboutMetricCounter'
import AboutReveal from '../ui/AboutReveal'
import AboutSectionTitle from '../ui/AboutSectionTitle'

function buildMetricTargets(metrics) {
  return [
    metrics?.contributionTypeCount ?? READINESS_METRIC_VALUES[0],
    metrics?.coordinationRoleGroupCount ?? READINESS_METRIC_VALUES[1],
    metrics?.workflowStepCount ?? READINESS_METRIC_VALUES[2],
  ]
}

export default function AboutReadinessSection({ metrics, platformStats, loading }) {
  const metricsRef = useRef(null)
  const [animate, setAnimate] = useState(false)
  const targets = useMemo(() => buildMetricTargets(metrics), [metrics])
  const values = useCounterAnimation(targets, animate)

  useEffect(() => {
    const node = metricsRef.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          setAnimate(true)
          observer.disconnect()
        })
      },
      { threshold: 0.45 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="readiness" id="readiness">
      <div className="container readiness-grid">
        <AboutReveal>
          <AboutEyebrow>Khả năng ứng dụng</AboutEyebrow>
          <AboutSectionTitle>Sẵn sàng cho giai đoạn kiểm thử và hoàn thiện thí điểm.</AboutSectionTitle>
          <p>
            Trong phạm vi đồ án tốt nghiệp, TiNi Relief đã được xây dựng ở mức nguyên mẫu phần mềm
            với các mô-đun nghiệp vụ cốt lõi để phục vụ trình diễn, kiểm thử và đánh giá tính khả
            thi. Việc triển khai trong thực tế cần thêm giai đoạn phối hợp với đơn vị vận hành,
            chuẩn hóa dữ liệu và kiểm thử theo bối cảnh địa phương.
          </p>
          {!loading && platformStats ? (
            <p className="ab-platform-stats" aria-live="polite">
              {platformStats.totalCampaigns} chiến dịch · {platformStats.totalDonations} đóng góp ·
              {' '}
              {platformStats.verifiedVolunteers} tình nguyện viên đã xác minh
            </p>
          ) : null}
          <div className="metrics" ref={metricsRef}>
            {METRIC_LABELS.map((label, index) => (
              <AboutMetricCounter
                key={label}
                value={values[index]}
                label={label}
              />
            ))}
          </div>
        </AboutReveal>

        <AboutReveal className="readiness-card" as="article">
          <span className="tag">Định hướng triển khai</span>
          <h3>Từng bước chuyển từ nguyên mẫu đến ứng dụng cộng đồng.</h3>
          <div className="checklist">
            {READINESS_CHECKLIST.map((item) => (
              <div key={item} className="check">
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </AboutReveal>
      </div>
    </section>
  )
}

AboutReadinessSection.propTypes = {
  metrics: PropTypes.shape({
    contributionTypeCount: PropTypes.number,
    coordinationRoleGroupCount: PropTypes.number,
    workflowStepCount: PropTypes.number,
  }),
  platformStats: PropTypes.shape({
    totalCampaigns: PropTypes.number,
    totalDonations: PropTypes.number,
    verifiedVolunteers: PropTypes.number,
  }),
  loading: PropTypes.bool,
}

AboutReadinessSection.defaultProps = {
  metrics: null,
  platformStats: null,
  loading: false,
}
