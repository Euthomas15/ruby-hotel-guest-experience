import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { Notice } from './components/Layout.jsx';
import { BookingProvider } from './context/BookingContext.jsx';
import { UiProvider } from './context/UiContext.jsx';
import { ROOM_ROUTE, ROUTES } from './lib/routes.js';
import { BookingPage, LookupPage } from './pages/BookingPages.jsx';
import { ConfirmedPage, FailedPage, PaymentPage, VerifyingPage } from './pages/PaymentPages.jsx';
import { GuestPage, RoomPage } from './pages/ReservationPages.jsx';
import { SearchPage } from './pages/SearchPage.jsx';
import { ConciergePage, TrackingPage } from './pages/ServicePages.jsx';
import { StaffPage } from './pages/StaffPage.jsx';
import { AccessPage, ArrivalPage, RecommendationsPage } from './pages/StayExtrasPages.jsx';

const PAGE_ROUTES = [
  [ROOM_ROUTE, RoomPage],
  [ROUTES.guest, GuestPage],
  [ROUTES.payment, PaymentPage],
  [ROUTES.verifying, VerifyingPage],
  [ROUTES.failed, FailedPage],
  [ROUTES.confirmed, ConfirmedPage],
  [ROUTES.lookup, LookupPage],
  [ROUTES.booking, BookingPage],
  [ROUTES.concierge, ConciergePage],
  [ROUTES.tracking, TrackingPage],
  [ROUTES.arrival, ArrivalPage],
  [ROUTES.access, AccessPage],
  [ROUTES.recommendations, RecommendationsPage],
  [ROUTES.staff, StaffPage],
];

function Shell() {
  const { pathname } = useLocation();
  return (
    <div className="page-shell">
      <Header />
      <main className="app-main">
        {pathname !== ROUTES.search && <Notice />}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <UiProvider>
        <BookingProvider>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<SearchPage />} />
              {PAGE_ROUTES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
              <Route path="*" element={<SearchPage />} />
            </Route>
          </Routes>
        </BookingProvider>
      </UiProvider>
    </BrowserRouter>
  );
}
