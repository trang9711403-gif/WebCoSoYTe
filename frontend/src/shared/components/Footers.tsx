export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface">
      <div className="mx-auto grid max-w-container-max grid-cols-1 gap-8 px-gutter py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="text-lg font-bold text-primary">WebCoSoYTe</p>
          <p className="mt-2 text-sm text-on-surface-variant">
            Hệ thống tra cứu vị trí cơ sở y tế tỉnh Vĩnh Long — bản đồ OSM và ảnh khảo sát thực địa.
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-on-surface">Liên kết</p>
          <ul className="space-y-2 text-sm text-on-surface-variant">
            <li><a href="/" className="transition-colors hover:text-primary">Trang chủ</a></li>
            <li><a href="/search" className="transition-colors hover:text-primary">Tìm kiếm</a></li>
            <li><a href="/map" className="transition-colors hover:text-primary">Bản đồ</a></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-on-surface">Hỗ trợ</p>
          <ul className="space-y-2 text-sm text-on-surface-variant">
            <li><a href="#" className="transition-colors hover:text-primary">Hướng dẫn sử dụng</a></li>
            <li><a href="#" className="transition-colors hover:text-primary">Câu hỏi thường gặp</a></li>
            <li><a href="#" className="transition-colors hover:text-primary">Báo cáo sai sót</a></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-on-surface">Liên hệ</p>
          <p className="text-sm text-on-surface-variant">Sở Y tế tỉnh Vĩnh Long</p>
          <p className="mt-1 text-sm text-on-surface-variant">ĐT: 02703.823.520</p>
        </div>
      </div>
      <div className="border-t border-outline-variant px-gutter py-4 text-center text-xs text-on-surface-variant">
        © 2026 WebCoSoYTe — Đề tài nghiên cứu | Bản đồ © OpenStreetMap contributors
      </div>
    </footer>
  );
}

export function DashboardFooter() {
  return (
    <footer className="shrink-0 border-t border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-container-max flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-gutter">
        <p className="text-sm text-on-surface-variant">© 2026 Sở Y tế Vĩnh Long. Bảo lưu mọi quyền.</p>
        <div className="flex flex-wrap gap-4 sm:gap-6">
          {['Quy định bảo mật', 'Điều khoản sử dụng', 'Liên hệ', 'Trợ giúp'].map((item) => (
            <a key={item} href="#" className="text-sm text-on-surface-variant transition-colors hover:text-primary">
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
