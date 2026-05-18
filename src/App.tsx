import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { ScriptEditorPage } from '@/pages/ScriptEditorPage';
import { LotteryPage } from '@/pages/LotteryPage';
import { ReplayPage } from '@/pages/ReplayPage';
import { HostingConsolePage } from '@/pages/HostingConsolePage';
import { AdminPage } from '@/pages/AdminPage';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/activities" replace />} />
      <Route element={<Layout />}>
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/:id/script" element={<ScriptEditorPage />} />
        <Route path="/activities/:id/lottery" element={<LotteryPage />} />
        <Route path="/activities/:id/replay" element={<ReplayPage />} />
        <Route path="/hosting-console" element={<HostingConsolePage />} />
        <Route path="/hosting-demo" element={<Navigate to="/hosting-console" replace />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/activities/:id/console" element={<Navigate to="/hosting-console" replace />} />
      </Route>
    </Routes>
  );
};

export default App;
