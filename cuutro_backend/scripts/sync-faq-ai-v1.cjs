/**
 * Đồng bộ doc/faq theo doc/ai_v1.txt (front matter, file mới, làm sạch).
 * Chạy: node scripts/sync-faq-ai-v1.cjs
 */
const fs = require('fs')
const path = require('path')

const FAQ_ROOT = path.join(__dirname, '../doc/faq')

const FRONT_MATTER = {
  'public/01-vai-tro-tong-quan.md': `---
title: "Vai trò tổng quan trong hệ thống TiNi Relief"
source_type: "FAQ"
module: "AUTH"
role_scope: "PUBLIC"
version: 1
tags: ["vai-tro", "phan-quyen", "guest", "user", "volunteer", "admin"]
---
`,
  'public/02-chien-dich-cong-khai.md': `---
title: "Xem chiến dịch công khai và ủng hộ"
source_type: "USER_GUIDE"
module: "CAMPAIGN"
role_scope: "PUBLIC"
version: 1
tags: ["chien-dich", "cong-khai", "ung-ho", "featured", "top-open"]
---
`,
  'public/03-tro-ly-ai-pham-vi.md': `---
title: "Trợ lý AI: phạm vi và cách dùng"
source_type: "FAQ"
module: "AI_ASSISTANT"
role_scope: "PUBLIC"
version: 1
tags: ["ai", "rag", "chatbox", "pham-vi"]
---
`,
  'user/01-tai-khoan-dang-nhap.md': `---
title: "Tài khoản và đăng nhập người dùng"
source_type: "USER_GUIDE"
module: "AUTH"
role_scope: "USER"
version: 1
tags: ["tai-khoan", "dang-nhap", "user", "bao-mat"]
---
`,
  'user/02-yeu-cau-cuu-tro.md': `---
title: "Tạo và theo dõi yêu cầu cứu trợ"
source_type: "USER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "USER"
version: 1
tags: ["yeu-cau-cuu-tro", "relief-request", "workflow"]
---
`,
  'user/03-dong-gop-chien-dich.md': `---
title: "Đóng góp chiến dịch (người dùng)"
source_type: "USER_GUIDE"
module: "DONATION"
role_scope: "USER"
version: 1
tags: ["dong-gop", "chien-dich", "my-donations"]
---
`,
  'user/04-ho-so-va-bao-mat.md': `---
title: "Hồ sơ cá nhân và bảo mật"
source_type: "USER_GUIDE"
module: "AUTH"
role_scope: "USER"
version: 1
tags: ["ho-so", "profile", "bao-mat"]
---
`,
  'volunteer/01-dang-ky-xac-minh.md': `---
title: "Đăng ký và xác minh tình nguyện viên"
source_type: "VOLUNTEER_GUIDE"
module: "VOLUNTEER"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "dang-ky", "xac-minh"]
---
`,
  'volunteer/02-dashboard-nhiem-vu.md': `---
title: "Dashboard và nhiệm vụ tình nguyện viên"
source_type: "VOLUNTEER_GUIDE"
module: "VOLUNTEER"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "dashboard", "nhiem-vu"]
---
`,
  'volunteer/03-xac-minh-yeu-cau.md': `---
title: "Xác minh yêu cầu cứu trợ hiện trường"
source_type: "VOLUNTEER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "xac-minh", "field-verify"]
---
`,
  'volunteer/04-tiep-nhan-hien-vat.md': `---
title: "Tiếp nhận hiện vật (hướng dẫn nhanh)"
source_type: "VOLUNTEER_GUIDE"
module: "RECEIVING"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "tiep-nhan", "hien-vat"]
---
`,
  'volunteer/05-bao-cao-chien-dich.md': `---
title: "Báo cáo chiến dịch (tình nguyện viên)"
source_type: "VOLUNTEER_GUIDE"
module: "REPORT"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "bao-cao", "chien-dich"]
---
`,
  'admin/01-dashboard-tong-quan.md': `---
title: "Dashboard quản trị tổng quan"
source_type: "ADMIN_GUIDE"
module: "DASHBOARD"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dashboard", "kpi"]
---
`,
  'admin/02-quan-ly-yeu-cau-cuu-tro.md': `---
title: "Quản lý yêu cầu cứu trợ (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "ADMIN"
version: 1
tags: ["admin", "yeu-cau-cuu-tro", "requests"]
---
`,
  'admin/03-quan-ly-chien-dich.md': `---
title: "Quản lý chiến dịch (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "CAMPAIGN"
role_scope: "ADMIN"
version: 1
tags: ["admin", "chien-dich", "campaigns"]
---
`,
  'admin/04-quan-ly-dong-gop.md': `---
title: "Quản lý đóng góp (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "DONATION"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dong-gop", "donations"]
---
`,
  'admin/05-diem-tap-ket.md': `---
title: "Quản lý điểm tập kết"
source_type: "ADMIN_GUIDE"
module: "STAGING_POINT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "diem-tap-ket", "staging-points"]
---
`,
  'admin/06-quan-ly-nguoi-dung-tnv.md': `---
title: "Quản lý người dùng và tình nguyện viên"
source_type: "ADMIN_GUIDE"
module: "USER_MANAGEMENT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "users", "volunteer", "role"]
---
`,
  'admin/07-bao-cao-va-ai-ingest.md': `---
title: "Báo cáo chiến dịch và nạp tài liệu AI"
source_type: "ADMIN_GUIDE"
module: "AI_ASSISTANT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "bao-cao", "ai", "ingest", "rag"]
---
`,
}

const APPEND_SECTIONS = {
  'public/01-vai-tro-tong-quan.md': `

## Trợ lý AI trả lời theo vai trò

Trợ lý AI sử dụng phạm vi tài liệu theo quyền truy cập:

- Khách chưa đăng nhập chỉ xem tài liệu \`PUBLIC\`.
- USER xem được tài liệu \`PUBLIC\` và \`USER\`.
- VOLUNTEER xem được tài liệu \`PUBLIC\`, \`USER\` và \`VOLUNTEER\`.
- ADMIN xem được toàn bộ tài liệu \`PUBLIC\`, \`USER\`, \`VOLUNTEER\`, \`ADMIN\`.

Nếu người dùng hỏi về chức năng vượt quyền, trợ lý AI chỉ giải thích ở mức tổng quan và không cung cấp hướng dẫn nội bộ chi tiết.
`,
  'public/03-tro-ly-ai-pham-vi.md': `

## Trợ lý AI có thể làm gì?

Trợ lý AI có thể:

- Giải thích cách sử dụng hệ thống.
- Hướng dẫn tạo yêu cầu cứu trợ.
- Hướng dẫn đóng góp chiến dịch.
- Giải thích trạng thái yêu cầu, chiến dịch, đóng góp.
- Hướng dẫn xử lý lỗi thường gặp.
- Trả lời dựa trên tài liệu đã được admin nạp vào hệ thống.

## Trợ lý AI không tự làm gì?

Trợ lý AI không tự động:

- Tạo yêu cầu cứu trợ thật.
- Duyệt hoặc từ chối yêu cầu.
- Xác nhận giao dịch tiền.
- Thay đổi trạng thái chiến dịch.
- Công khai báo cáo.
- Truy cập tài liệu vượt quyền người dùng.

Các thao tác quan trọng phải do người dùng hoặc admin xác nhận trên giao diện hệ thống.
`,
}

const NEW_FILES = {
  'public/09-trang-thai-dong-gop.md': `---
title: "Trạng thái đóng góp"
source_type: "WORKFLOW"
module: "DONATION"
role_scope: "PUBLIC"
version: 1
tags: ["dong-gop", "trang-thai", "pledged", "confirmed"]
---

# Trạng thái đóng góp

## Mục đích

Tài liệu này giải thích các trạng thái của một khoản đóng góp tiền hoặc hiện vật trong hệ thống.

## Các trạng thái chính

### PLEDGED

Người dùng đã cam kết đóng góp nhưng hệ thống chưa xác nhận đã nhận tiền hoặc hiện vật.

### PAID_PENDING_CONFIRM

Người dùng đã chuyển khoản hoặc hệ thống đang chờ đối soát sao kê ngân hàng.

### RECEIVED_PENDING_CONFIRM

Hiện vật đã được tình nguyện viên tiếp nhận nhưng đang chờ admin xác nhận cuối cùng.

### CONFIRMED

Khoản đóng góp đã được xác nhận hợp lệ. Với tiền, số tiền được tính vào tiến độ chiến dịch. Với hiện vật, số lượng có thể được tính vào nhu cầu hoặc kho.

### NEED_MORE_INFO

Khoản đóng góp cần bổ sung thông tin, ví dụ thiếu mã chuyển khoản, sai số tiền, thiếu biên lai hoặc hiện vật giao không khớp.

### REJECTED

Khoản đóng góp bị từ chối do không đủ căn cứ xác nhận hoặc không phù hợp với chiến dịch.

### CANCELLED

Khoản đóng góp bị hủy bởi người dùng hoặc admin theo quy trình.

## Câu hỏi thường gặp

### Vì sao đóng góp của tôi chưa được xác nhận?

Có thể giao dịch chưa khớp sao kê, hiện vật chưa được tiếp nhận hoặc admin chưa xác nhận.

### Khi nào đóng góp được tính vào chiến dịch?

Khi trạng thái là \`CONFIRMED\`.

### Tôi chuyển khoản rồi nhưng vẫn là PLEDGED thì sao?

Bạn nên chờ hệ thống đồng bộ sao kê. Nếu lâu chưa cập nhật, hãy lưu biên lai và liên hệ admin.
`,
  'user/05-bo-sung-thong-tin-yeu-cau.md': `---
title: "Bổ sung thông tin yêu cầu cứu trợ"
source_type: "USER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "USER"
version: 1
tags: ["bo-sung-thong-tin", "need-more-info", "yeu-cau-cuu-tro"]
---

# Bổ sung thông tin yêu cầu cứu trợ

## Khi nào cần bổ sung?

Người dùng cần bổ sung thông tin khi yêu cầu chuyển sang trạng thái \`NEED_MORE_INFO\` hoặc admin để lại ghi chú yêu cầu cập nhật.

## Các thông tin thường cần bổ sung

- Địa chỉ chi tiết hơn.
- Số điện thoại người liên hệ.
- Ảnh hiện trường.
- Tài liệu minh chứng.
- Số người bị ảnh hưởng.
- Nhu cầu cụ thể.
- Thông tin người được hỗ trợ.
- Mối quan hệ nếu là yêu cầu đại diện.

## Cách xử lý

1. Đăng nhập tài khoản.
2. Vào mục **Yêu cầu của tôi** tại \`/relief-request/history\`.
3. Mở yêu cầu cần bổ sung.
4. Đọc ghi chú của admin.
5. Cập nhật thông tin còn thiếu.
6. Gửi lại để admin xem xét.

## Lưu ý

Không nên tạo yêu cầu mới nếu yêu cầu cũ chỉ cần bổ sung thông tin. Việc tạo trùng có thể làm chậm quá trình xử lý.
`,
  'user/06-tao-yeu-cau-dai-dien.md': `---
title: "Tạo yêu cầu đại diện cho người khác"
source_type: "USER_GUIDE"
module: "BENEFICIARY"
role_scope: "USER"
version: 1
tags: ["dai-dien", "beneficiary", "nguoi-duoc-ho-tro", "yeu-cau-cuu-tro"]
---

# Tạo yêu cầu đại diện cho người khác

## Khi nào dùng?

Dùng khi người tạo yêu cầu không phải là người trực tiếp cần hỗ trợ.

Ví dụ: con cháu tạo cho cha mẹ, hàng xóm tạo cho hộ dân, đại diện địa phương tạo cho nhiều hộ.

## Thông tin cần nhập

- Tên người hoặc hộ được hỗ trợ.
- Số điện thoại nếu có.
- Địa chỉ hoặc khu vực.
- Số người bị ảnh hưởng.
- Mối quan hệ với người được hỗ trợ.
- Ghi chú xác minh.
- Nhu cầu hỗ trợ cụ thể.

## Cách tạo

1. Đăng nhập USER.
2. Vào **Tạo yêu cầu cứu trợ** tại \`/relief-request/create\`.
3. Chọn loại người gửi: **Đại diện**.
4. Điền thông tin người được hỗ trợ và mô tả sự cố.
5. Gửi yêu cầu — admin sẽ xem xét và xác minh.

## Lưu ý

Nên có sự đồng ý của người được hỗ trợ khi cung cấp hình ảnh hoặc thông tin cá nhân.
`,
  'public/10-quy-trinh-dong-gop-hien-vat.md': `---
title: "Quy trình đóng góp hiện vật"
source_type: "WORKFLOW"
module: "DONATION"
role_scope: "PUBLIC"
version: 1
tags: ["dong-gop", "hien-vat", "diem-tap-ket", "volunteer"]
---

# Quy trình đóng góp hiện vật

## Mục đích

Hướng dẫn người dùng đóng góp hàng hóa, vật phẩm hoặc tài sản cho chiến dịch.

## Điều kiện

Chiến dịch nên đang mở nhận đóng góp (\`FUNDRAISING_OPEN\`) và có nhu cầu hiện vật rõ ràng.

## Quy trình

1. Mở trang chi tiết chiến dịch tại \`/campaigns/{id}\`.
2. Chọn hình thức đóng góp hiện vật.
3. Chọn loại hàng hoặc nhập tên hàng.
4. Nhập số lượng và đơn vị.
5. Chọn hoặc xem điểm tập kết.
6. Mang hàng đến điểm tiếp nhận.
7. Tình nguyện viên đối chiếu và xác nhận tiếp nhận.
8. Admin xác nhận nếu quy trình yêu cầu.
9. Hiện vật được tính vào tiến độ hoặc kho.

## Lưu ý

Không nên đóng góp hàng đã hư hỏng, hết hạn, không an toàn hoặc không phù hợp với nhu cầu chiến dịch.

## Câu hỏi thường gặp

### Tôi giao ít hơn số lượng đã đăng ký thì sao?

Tình nguyện viên ghi nhận số lượng thực nhận.

### Ai xác nhận hiện vật?

Tình nguyện viên thường tiếp nhận ban đầu. Admin có thể xác nhận cuối cùng tùy quy trình.
`,
  'public/11-minh-bach-dong-gop.md': `---
title: "Minh bạch đóng góp"
source_type: "POLICY"
module: "DONATION"
role_scope: "PUBLIC"
version: 1
tags: ["minh-bach", "dong-gop", "bao-cao", "sao-ke"]
---

# Minh bạch đóng góp

## Nguyên tắc

Mỗi khoản đóng góp nên được ghi nhận rõ ràng, gắn với chiến dịch cụ thể và có trạng thái xử lý minh bạch.

## Đóng góp tiền

Đóng góp tiền cần được đối soát qua sao kê hoặc xác nhận hợp lệ trước khi tính vào tiến độ chiến dịch.

## Đóng góp hiện vật

Đóng góp hiện vật cần được tình nguyện viên tiếp nhận và ghi nhận số lượng thực tế.

## Báo cáo

Sau chiến dịch, admin có thể công khai báo cáo gồm tổng tiền, hiện vật, nhu cầu đã đáp ứng và hoạt động đã thực hiện.

## Bảo vệ thông tin cá nhân

Khi công khai, hệ thống hạn chế hiển thị số điện thoại, địa chỉ chi tiết, giấy tờ cá nhân hoặc thông tin trẻ em.
`,
  'volunteer/07-quy-tac-an-toan-tinh-nguyen-vien.md': `---
title: "Quy tắc an toàn cho tình nguyện viên"
source_type: "POLICY"
module: "VOLUNTEER"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "an-toan", "bao-mat", "tac-nghiep"]
---

# Quy tắc an toàn cho tình nguyện viên

## Nguyên tắc chung

Tình nguyện viên cần bảo đảm an toàn cho bản thân, người được hỗ trợ và dữ liệu của hệ thống.

## Không tự ý đi vào khu vực nguy hiểm

Không nên tự ý vào khu vực lũ, cháy, sạt lở hoặc vùng bị phong tỏa nếu chưa được phân công và chưa có phương án an toàn.

## Không tự ý hứa hỗ trợ

Không cam kết tiền, hàng hoặc chính sách hỗ trợ nếu chưa được admin xác nhận.

## Không thu tiền cá nhân

Đóng góp tiền nên đi qua kênh chính thức của hệ thống.

## Bảo mật thông tin

Không công khai số điện thoại, địa chỉ chi tiết, hình ảnh nhạy cảm hoặc giấy tờ cá nhân của người được hỗ trợ.

## Khi gặp rủi ro

Dừng nhiệm vụ, rời khỏi khu vực an toàn và báo admin.
`,
  'admin/11-bao-cao-va-minh-bach-chi-tiet.md': `---
title: "Admin báo cáo và minh bạch chi tiết"
source_type: "ADMIN_GUIDE"
module: "REPORT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "bao-cao", "minh-bach", "publish", "campaign-report"]
---

# Admin báo cáo và minh bạch chi tiết

## Mục đích

Hướng dẫn admin quản lý, duyệt và công khai báo cáo chiến dịch tại \`/admin/campaign-reports\`.

## Trạng thái báo cáo

- \`DRAFT\`: đang soạn.
- \`SUBMITTED\`: đã gửi để kiểm tra.
- \`NEED_MORE_INFO\`: cần bổ sung.
- \`APPROVED\`: đã duyệt nội bộ.
- \`PUBLISHED\`: đã công khai.
- \`REJECTED\`: bị từ chối.

## Quy trình duyệt

1. Mở danh sách báo cáo.
2. Xem nội dung, số liệu và file đính kèm.
3. Yêu cầu bổ sung nếu thiếu.
4. Duyệt nếu hợp lệ.
5. Công khai nếu phù hợp cho cộng đồng.

## Lưu ý công khai

Không công khai thông tin nhạy cảm như CCCD, tài khoản ngân hàng cá nhân hoặc hình ảnh gây tổn thương.
`,
  'admin/12-dashboard-va-thong-ke-chi-tiet.md': `---
title: "Admin dashboard và thống kê chi tiết"
source_type: "ADMIN_GUIDE"
module: "DASHBOARD"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dashboard", "kpi", "thong-ke", "canh-bao"]
---

# Admin dashboard và thống kê chi tiết

## Mục đích

Dashboard tại \`/admin\` giúp admin nắm nhanh tình hình vận hành.

## Chỉ số yêu cầu cứu trợ

- Yêu cầu mới, chờ phân loại, cần bổ sung thông tin.
- Đang xác minh hiện trường, đã xác minh, đã chuyển chiến dịch.

## Chỉ số chiến dịch

- Chiến dịch đang mở gây quỹ, sắp kết thúc, đã đóng.
- Tiến độ quỹ và nhu cầu hiện vật còn thiếu.

## Chỉ số đóng góp

- Tiền chờ đối soát, giao dịch chưa khớp.
- Hiện vật chờ tiếp nhận hoặc chờ xác nhận.

## Ưu tiên xử lý

1. Yêu cầu \`CRITICAL\` hoặc \`HIGH\`.
2. Giao dịch tiền có biên lai nhưng chưa khớp.
3. Báo cáo chờ công khai.
4. Hồ sơ volunteer chờ duyệt.
`,
}

function hasFrontMatter(content) {
  return content.trimStart().startsWith('---')
}

function prependFrontMatter(relPath, fm) {
  const full = path.join(FAQ_ROOT, relPath)
  if (!fs.existsSync(full)) return
  let content = fs.readFileSync(full, 'utf8')
  if (hasFrontMatter(content)) return
  content = fm + content.replace(/^\n+/, '')
  fs.writeFileSync(full, content, 'utf8')
  console.log('front matter:', relPath)
}

function appendSection(relPath, section) {
  const full = path.join(FAQ_ROOT, relPath)
  if (!fs.existsSync(full)) return
  let content = fs.readFileSync(full, 'utf8')
  const marker = section.trim().slice(0, 40)
  if (content.includes(marker)) return
  fs.writeFileSync(full, content.trimEnd() + section, 'utf8')
  console.log('append:', relPath)
}

function cleanVolunteer06() {
  const full = path.join(FAQ_ROOT, 'volunteer/06-tiep-nhan-hien-vat-chi-tiet.md')
  let content = fs.readFileSync(full, 'utf8')
  const cut = content.search(/\n7\. Gợi ý cách ingest/)
  if (cut > 0) {
    content = content.slice(0, cut).trimEnd() + '\n'
    content = content.replace(
      /^module: "VOLUNTEER_DONATION_RECEIVING"/m,
      'module: "RECEIVING"',
    )
    fs.writeFileSync(full, content, 'utf8')
    console.log('cleaned: volunteer/06')
  }
}

function fixPublic07() {
  const full = path.join(FAQ_ROOT, 'public/07-loi-thuong-gap.md')
  let content = fs.readFileSync(full, 'utf8')
  content = content.replace(
    /## AI không tìm thấy thông tin[\s\S]*?## Không có quyền truy cập/,
    `## Trợ lý AI không tìm thấy thông tin

Điều này xảy ra khi:

- Câu hỏi nằm ngoài phạm vi tài liệu đã nạp.
- Tài liệu liên quan chưa được cập nhật.
- Người dùng chưa đăng nhập nhưng hỏi về chức năng cần tài khoản USER/VOLUNTEER/ADMIN.
- Câu hỏi quá mơ hồ.

Cách xử lý:

1. Hỏi cụ thể hơn (tên trạng thái, đường dẫn trang).
2. Đăng nhập nếu câu hỏi liên quan tài khoản cá nhân.
3. Liên hệ admin nếu cần hỗ trợ thêm.

## Không có quyền truy cập`,
  )
  fs.writeFileSync(full, content, 'utf8')
  console.log('fixed: public/07')
}

function writeNewFiles() {
  for (const [rel, body] of Object.entries(NEW_FILES)) {
    const full = path.join(FAQ_ROOT, rel)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, body, 'utf8')
    console.log('created:', rel)
  }
}

writeNewFiles()
cleanVolunteer06()
fixPublic07()
for (const [rel, fm] of Object.entries(FRONT_MATTER)) {
  prependFrontMatter(rel, fm)
}
for (const [rel, section] of Object.entries(APPEND_SECTIONS)) {
  appendSection(rel, section)
}

console.log('Done.')
