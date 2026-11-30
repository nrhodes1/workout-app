import { Suspense, lazy } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ConflictSheet } from './cloud/AccountSection';
import { CalendarFeedProvider } from './calendar/CalendarFeedProvider';
import { CloudProvider } from './cloud/CloudProvider';
import { NotifyProvider } from './notify/NotifyProvider';
import { Calendar } from './screens/Calendar';
import { Setup } from './screens/Setup';
import { Today } from './screens/Today';
import { Workout } from './screens/Workout';
import { StoreProvider } from './store';

// Dev-only: the gallery is dropped from production builds.
const FigureGallery = import.meta.env.DEV ? lazy(() => import('./figures/gallery/FigureGallery')) : null;

function Shell() {
  const { pathname } = useLocation();
  const inWorkout = pathname === '/workout';
  return (
    <>
      <main className="app">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/workout" element={<Workout />} />
          {FigureGallery && (
            <Route
              path="/dev/figures"
              element={
                <Suspense fallback={null}>
                  <FigureGallery />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <ConflictSheet />
      {!inWorkout && (
        <nav className="tabbar" aria-label="Main">
          <div className="tabbar-inner">
            {[
              ['/', 'Today'],
              ['/calendar', 'Calendar'],
              ['/setup', 'Profile'],
            ].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <CloudProvider>
        <NotifyProvider>
          <CalendarFeedProvider>
            <HashRouter>
              <Shell />
            </HashRouter>
          </CalendarFeedProvider>
        </NotifyProvider>
      </CloudProvider>
    </StoreProvider>
  );
}
