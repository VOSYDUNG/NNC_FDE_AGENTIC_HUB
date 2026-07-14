export const profile = {
  name: 'Võ Sỹ Dũng',
  title: 'FDE Agentic Systems Lead · AI R&D at NNC',
  taglineVi: 'Kiến tạo hệ thống Agentic AI & AI-Native Operations System (AI OS) kết nối IoT System cho doanh nghiệp.',
  taglineEn: 'Engineering Agentic AI & AI-Native Operations Systems connected to Industrial IoT Systems.',
  bioShort:
    'Tôi chuyên nghiên cứu R&D giải pháp Agentic AI, thiết lập các Industrial IoT Systems và tối ưu hóa kiến trúc AI-Native Operations System nhằm tự động hóa luồng vận hành thực tế.',
  bioLong:
    'Tôi có nền tảng vững chắc về Kỹ thuật máy tính, Industrial IoT Systems và AI-Native Architecture. Từng trực tiếp thiết kế giải pháp phần cứng thu thập dữ liệu bằng ESP32, Raspberry Pi qua giao thức MQTT kết nối cơ sở dữ liệu Firebase và Computer Vision. Tại NNC, tôi tập trung thiết kế các Agentic AI Workflow, tích hợp hệ thống dữ liệu doanh nghiệp và vận hành AI OS hỗ trợ quản trị tự động hóa.',
  companyContext:
    'NNC hoạt động sâu rộng trong hệ sinh thái phân phối, bán lẻ, dược phẩm, vật tư y tế, F&B và FMCG tại Lào. Ưu tiên hàng đầu của chúng tôi là chuyển đổi hệ thống sang AI-Native Operations System, tích hợp Agentic AI để chuẩn hóa quản trị, tối ưu hóa năng suất bán hàng, liên kết dữ liệu thời gian thực và quản lý thông suốt chuỗi cung ứng logistics.',
  capabilities: [
    {
      title: 'Khảo sát & Chuẩn hóa Hệ thống',
      body: 'Phân tích luồng vận hành hiện tại (Current State), xác định điểm nghẽn để sẵn sàng tích hợp AI-Native Operations System.'
    },
    {
      title: 'Thiết kế Agentic AI Workflow',
      body: 'Kiến thiết hệ thống AI Agent tự động xử lý nghiệp vụ, tự ra quyết định với cơ chế giám sát Human-in-the-loop.'
    },
    {
      title: 'Tích hợp IoT & Enterprise System',
      body: 'Liên kết hệ thống thiết bị IoT cảm biến thực tế với phần mềm quản trị doanh nghiệp (MISA, CRM, ERP, Google Sheets).'
    },
    {
      title: 'Prototype & AI-Native Pilot',
      body: 'Triển khai nhanh các phiên bản thử nghiệm AI OS, tự động hóa xử lý đơn hàng, điều phối vận hành và đo lường UAT.'
    },
    {
      title: 'Kiểm thử An toàn & Bàn giao',
      body: 'Đánh giá bảo mật, tối ưu hóa độ trễ hệ thống thiết bị IoT System và hoàn thiện tài liệu kỹ thuật chuyển giao.'
    }
  ],
  projects: [
    {
      name: 'PiOps — AI-Native Operations System & IoT Hub',
      status: 'Active R&D · Pilot',
      description:
        'Hệ điều hành vận hành thông minh tích hợp Agentic AI tự động hóa intake đơn hàng, tối ưu tuyến đường vận chuyển, đồng bộ dữ liệu cảm biến IoT System và tự động kết xuất báo cáo.'
    },
    {
      name: 'NNC Todo Daily — Agentic Workflows & MISA Sync',
      status: 'Production · Active',
      description:
        'Hệ thống AI Agent tự động lập kế hoạch, kiểm kho thông minh, đối chiếu dữ liệu vận hành thực tế và tự động đồng bộ hóa lên hệ thống kế toán doanh nghiệp.'
    },
    {
      name: 'MISA / Operations Data Integration System',
      status: 'Deployed · Integration',
      description:
        'Luồng kết nối API sâu giữa dữ liệu kinh doanh, công nợ, quản lý kho và hệ thống xử lý tự động của doanh nghiệp.'
    },
    {
      name: 'QR Ordering & Smart Client Intake System',
      status: 'Production · Deployed',
      description:
        'Ứng dụng quét mã QR đặt hàng thông minh, tự động hóa phân tích dữ liệu đơn hàng và cập nhật tức thời về trung tâm điều hành.'
    },
    {
      name: 'Embedded & Industrial IoT System Foundation',
      status: 'Core Infrastructure',
      description:
        'Hạ tầng phần cứng thu thập dữ liệu cảm biến thời gian thực sử dụng chip ESP32, MQTT Broker và camera AI nhận diện.'
    }
  ],
  process: [
    'Xác định vấn đề, owner và mục tiêu tối ưu hệ thống',
    'Map quy trình, cấu trúc dữ liệu và sự phụ thuộc hệ thống (Dependency)',
    'Chọn delta nhỏ nhất để tiến hành UAT & Pilot',
    'Triển khai bản thử nghiệm (Prototype) trong môi trường Sandbox',
    'Đo lường hiệu quả vận hành và quyết định tích hợp chính thức'
  ]
};

export const defaultMeetingTypes = [
  { name: 'Khảo sát bài toán', durationMinutes: 20, description: 'Làm rõ vấn đề và đầu ra mong muốn.' },
  { name: 'Review quy trình', durationMinutes: 30, description: 'Xem current state, dữ liệu và điểm nghẽn.' },
  { name: 'Scoping pilot', durationMinutes: 45, description: 'Chốt phạm vi, KPI, owner và dependency.' },
  { name: 'Technical review', durationMinutes: 45, description: 'Review logic, kiến trúc hoặc lỗi hệ thống.' },
  { name: 'Project sync', durationMinutes: 30, description: 'Đồng bộ tiến độ, quyết định và next gate.' }
];
