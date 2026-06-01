import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RequestForm } from './components/RequestForm';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Panel } from './pages/Panel';
import { CompleteOrder } from './pages/CompleteOrder';
import { Checkout } from './pages/Checkout';
import { SeekerOrders } from './pages/SeekerOrders';
import { OrderDetail } from './pages/OrderDetail';
import { ProviderOnboarding } from './pages/ProviderOnboarding';
import { ProviderJobs } from './pages/ProviderJobs';
import { ProviderActive } from './pages/ProviderActive';

export function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/giris" element={<Login />} />
          <Route path="/kayit" element={<Register />} />

          <Route
            path="/panel"
            element={
              <ProtectedRoute>
                <Panel />
              </ProtectedRoute>
            }
          />

          {/* Seeker */}
          <Route
            path="/talep"
            element={
              <ProtectedRoute role="seeker">
                <RequestForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/talep-tamamla"
            element={
              <ProtectedRoute role="seeker">
                <CompleteOrder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/odeme/:orderId"
            element={
              <ProtectedRoute role="seeker">
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/siparislerim"
            element={
              <ProtectedRoute role="seeker">
                <SeekerOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/siparis/:id"
            element={
              <ProtectedRoute>
                <OrderDetail />
              </ProtectedRoute>
            }
          />

          {/* Provider */}
          <Route
            path="/saglayici/onboarding"
            element={
              <ProtectedRoute role="provider">
                <ProviderOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saglayici/isler"
            element={
              <ProtectedRoute role="provider">
                <ProviderJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saglayici/aktif"
            element={
              <ProtectedRoute role="provider">
                <ProviderActive />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Landing />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
