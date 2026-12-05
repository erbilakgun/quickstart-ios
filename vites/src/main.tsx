import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider } from './store';
import { ChildLayout } from './components/Layout';
import { Home, NewChild } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { Subjects, SubjectDetail } from './pages/Subjects';
import { Journal } from './pages/Journal';
import { Exams } from './pages/Exams';
import { Grades } from './pages/Grades';
import { Growth } from './pages/Growth';
import { Settings } from './pages/Settings';
import { Parent } from './pages/Parent';
import './styles.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/yeni" element={<NewChild />} />
          <Route path="/aile" element={<Parent />} />
          <Route path="/c/:childId" element={<ChildLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dersler" element={<Subjects />} />
            <Route path="ders/:grade/:subjectId" element={<SubjectDetail />} />
            <Route path="gunluk" element={<Journal />} />
            <Route path="denemeler" element={<Exams />} />
            <Route path="notlar" element={<Grades />} />
            <Route path="gelisim" element={<Growth />} />
            <Route path="ayarlar" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  </StrictMode>,
);
