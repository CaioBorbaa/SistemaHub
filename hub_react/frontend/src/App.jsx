import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './context/AuthContext';
import Carregando from './components/Carregando';
import PublicLayout from './components/PublicLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import NaoEncontrada from './pages/NaoEncontrada';
import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import Dashboard from './admin/pages/Dashboard';
import Sistemas from './admin/pages/Sistemas';
import Categorias from './admin/pages/Categorias';
import Banners from './admin/pages/Banners';
import Usuarios from './admin/pages/Usuarios';
import Avisos from './admin/pages/Avisos';
import Temas from './admin/pages/Temas';

function ExigeLogin() {
  const { usuario, carregando } = useAuth();
  const local = useLocation();
  if (carregando) return <Carregando tela />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  return <Outlet />;
}

function ExigeAdmin() {
  const { usuario, carregando } = useAuth();
  const local = useLocation();
  if (carregando) return <Carregando tela />;
  if (!usuario?.admin) return <Navigate to="/admin/login" replace state={{ de: local.pathname }} />;
  return <Outlet />;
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

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ExigeAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="sistemas" element={<Sistemas />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="banners" element={<Banners />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="temas" element={<Temas />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
