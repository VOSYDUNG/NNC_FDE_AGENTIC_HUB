import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { loadRuntimeConfig } from './config/runtime';
import type { RuntimeConfig } from './config/types';
import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { AdminPage } from './pages/AdminPage';
import { CrmPage } from './pages/CrmPage';
import { OsDashboardPage } from './pages/os/OsDashboardPage';
import { M6FactoryPage } from './pages/M6FactoryPage';
import { ModulePlaceholder } from './pages/ModulePlaceholder';

export default function App() {
  const [config, setConfig] = useState<RuntimeConfig | null>(null);
  useEffect(() => { void loadRuntimeConfig().then(setConfig); }, []);
  if (!config) return <div className="loading">Đang nạp cấu hình…</div>;
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<HomePage config={config} />} />
          <Route path="dat-lich" element={<BookingPage config={config} />} />
          <Route path="crm" element={<CrmPage config={config} />} />
          <Route path="admin" element={<AdminPage config={config} />} />
          <Route path="os" element={<OsDashboardPage config={config} />} />
          <Route path="os/*" element={<OsDashboardPage config={config} />} />
          <Route path="m6" element={<M6FactoryPage config={config} />} />
          <Route path="duyet-chi" element={<Navigate to="/" replace />} />
          <Route path="*" element={<ModulePlaceholder lesson="404" title="Không tìm thấy trang" description="Kiểm tra lại đường dẫn." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
