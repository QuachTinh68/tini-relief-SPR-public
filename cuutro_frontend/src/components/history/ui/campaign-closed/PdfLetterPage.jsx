import logo from '../../../../assets/images/logos/logo.png'

function moneyVnd(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(x)
}

export default function PdfLetterPage({ header, stats, config, signatureDataUrl }) {
  return (
    <article className="pdf-page paper print-letter">
      <div className="page-padding">
        <div className="brand-top">
          <div className="logo-mark">
            <img src={logo} alt="TiNi Relief" className="letter-logo" />
            <div className="brand-name">
              <strong>TiNi Relief</strong><br />
            </div>
          </div>
          <div className="date-line">{config.reportDate}</div>
        </div>

        <div className="letter-recipient">
          Kính gửi: <strong>{config.recipient}</strong><br />
          Báo cáo về chiến dịch <strong>{header?.name || '—'}</strong>
        </div>

        <div className="letter-body">
          <p>{config.intro}</p>
          <p>
            Chiến dịch <span className="highlight">{header?.name || '—'}</span> ghi nhận tổng giá trị ủng hộ đã xác nhận là{' '}
            <span className="highlight">{moneyVnd(stats?.verifiedCash)}</span>, đến từ{' '}
            <span className="highlight">{stats?.donorCount || 0} người ủng hộ</span> với{' '}
            <span className="highlight">{stats?.contributionCount || 0} lượt ủng hộ</span>.
          </p>
          <p>
            Bộ hồ sơ đi kèm gồm báo cáo tổng hợp, accountability form, phụ lục ảnh/video minh chứng và sao kê thống kê để phục vụ đối chiếu nội bộ
            hoặc công khai minh bạch theo phạm vi được phép.
          </p>
          <p>
            Xin trân trọng cảm ơn sự đồng hành của các cá nhân, tổ chức, volunteer và đối tác địa phương đã góp phần hoàn thành chiến dịch.
          </p>
        </div>

        <div className="closing-block">
          <div>
            <div className="slogan">Kết nối đúng nơi • Hỗ trợ đúng lúc • Minh bạch đến cuối chiến dịch</div>
          </div>
          <div className="sign-wrap">
            {signatureDataUrl ? (
              <img
                src={signatureDataUrl}
                alt="Chữ ký"
                style={{ position: 'absolute', left: 34, top: 52, width: 190, height: 72, objectFit: 'contain', transform: 'rotate(-6deg)' }}
              />
            ) : null}
            <div className="contact-sign">
              <strong>{config.signerName}</strong><br />
              {config.signerRole}<br />
              TiNi Relief<br />
              Điện thoại: 0918 772 772<br />
              Email: report@tini-relief.vn
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

