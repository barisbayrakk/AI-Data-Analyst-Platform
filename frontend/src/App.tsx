import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { DataUpload } from './pages/DataUpload';
import { DataManagementPage } from './pages/DataManagementPage';
import { DataExplorerPage } from './pages/DataExplorerPage';
import { SettingsPage } from './pages/SettingsPage';
import { CustomChartsPage } from './pages/CustomChartsPage';
import { ModelComparisonPage } from './pages/ModelComparisonPage';
import { ReportsPage } from './pages/ReportsPage';
import { HelpPage } from './pages/HelpPage';
import { ChatWidget } from './components/ai/ChatWidget';
import { useSettingsStore } from './store/useSettingsStore';

export function App() {
  const { theme } = useSettingsStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/data-upload" element={<DataUpload />} />
          <Route path="/data-management" element={<DataManagementPage />} />
          <Route path="/custom-charts" element={<CustomChartsPage />} />
          <Route path="/models" element={<ModelComparisonPage />} />
          <Route path="/explorer" element={<DataExplorerPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<HelpPage />} />
        </Routes>
        <ChatWidget />
      </MainLayout>
    </Router>
  );
}

export default App;
