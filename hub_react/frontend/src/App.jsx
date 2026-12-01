import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router';
import { useAuth } from './context/AuthContext';
import { inicioDoPainel } from './lib/painel';
import Carregando from './components/Carregando';
import PublicLayout from './components/PublicLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import NaoEncontrada from './pages/NaoEncontrada';

// O painel administrativo é um pacote à parte: quem só usa o hub nunca baixa esse código.
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const Sistemas = lazy(() => import('./admin/pages/Sistemas'));
const Categorias = lazy(() => import('./admin/pages/Categorias'));
const Banners = lazy(() => import('./admin/pages/Banners'));
const Usuarios = lazy(() => import('./admin/pages/Usuarios'));
const Avisos = lazy(() => import('./admin/pages/Avisos'));
const Temas = lazy(() => import('./admin/pages/Temas'));
// Telas do RH (dentro do painel administrativo, só para quem tem RH no perfil)
const RhInicio = lazy(() => import('./rh/pages/Inicio'));
const RhColaboradores = lazy(() => import('./rh/pages/Colaboradores'));
const RhHistorico = lazy(() => import('./rh/pages/Historico'));
const RhFactorial = lazy(() => import('./rh/pages/Factorial'));

function ExigeLogin() {
  const { usuario, carregando } = useAuth();
  const local = useLocation();
  if (carregando) return <Carregando tela />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  return <Outlet />;
}

/** Protege o painel administrativo: entra quem tem alguma área liberada (T.I., RH, Marketing). */
function ExigePainel() {
  const { usuario, carregando } = useAuth();
  const local = useLocation();
  if (carregando) return <Carregando tela />;
  if (!usuario?.painel) return <Navigate to="/admin/login" replace state={{ de: local.pathname + local.search }} />;
  return (
    <Suspense fallback={<Carregando tela />}>
      <Outlet />
    </Suspense>
  );
}

/** Libera as telas de uma área (`permissao`: "admin", "rh", "marketing"); sem ela, volta ao início do painel. */
function Exige({ permissao }) {
  const { usuario } = useAuth();
  if (!usuario?.[permissao]) return <Navigate to={inicioDoPainel(usuario)} replace />;
  return <Outlet />;
}

/** Endereços antigos do painel do RH (/rh/...) passam a abrir dentro de /admin/rh/... */
function RedirecionaRh() {
  const { '*': resto = '' } = useParams();
  const { search } = useLocation();
  const destino = resto === 'login' ? '/admin/login' : `/admin/rh${resto ? `/${resto}` : ''}`;
  return <Navigate to={destino + search} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route element={<ExigeLogin />}>
          <Route index element={<Home />} />
        </Route>
        <Route path="*" element={<NaoEncontrada />} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<Carregando tela />}>
            <AdminLogin />
          </Suspense>
        }
      />
      <Route path="/admin" element={<ExigePainel />}>
        <Route element={<AdminLayout />}>
          {/* T.I. */}
          <Route element={<Exige permissao="admin" />}>
            <Route index element={<Dashboard />} />
            <Route path="sistemas" element={<Sistemas />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="banners" element={<Banners />} />
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="avisos" element={<Avisos />} />
            <Route path="temas" element={<Temas />} />
          </Route>
          {/* RH */}
          <Route path="rh" element={<Exige permissao="rh" />}>
            <Route index element={<RhInicio />} />
            <Route path="colaboradores" element={<RhColaboradores />} />
            <Route path="avisos" element={<Avisos base="/rh/avisos" />} />
            <Route path="historico" element={<RhHistorico />} />
            <Route path="factorial" element={<RhFactorial />} />
          </Route>
          {/* Marketing: banners e avisos (API própria, /api/marketing) */}
          <Route path="marketing" element={<Exige permissao="marketing" />}>
            <Route index element={<Navigate to="banners" replace />} />
            <Route path="banners" element={<Banners base="/marketing/banners" />} />
            <Route path="avisos" element={<Avisos base="/marketing/avisos" />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>

      {/* endereços antigos do painel do RH */}
      <Route path="/rh/*" element={<RedirecionaRh />} />
    </Routes>
  );
}
