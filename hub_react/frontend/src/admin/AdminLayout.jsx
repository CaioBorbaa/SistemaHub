import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  ExternalLink, History, IdCard, Images, RefreshCw, LayoutDashboard, LayoutGrid, LogOut, Megaphone, Menu, Sparkles, Tags, Users, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FeedbackProvider } from './ui/Feedback';
import Carregando from '../components/Carregando';

/**
 * Menu do painel administrativo, em seções. Cada seção só aparece para quem tem a
 * permissão dela no perfil (`usuario.admin`, `usuario.rh`...), que vem do nível de
 * acesso. Para criar uma área nova (ex.: Marketing), acrescente uma seção aqui, as
 * rotas em App.jsx e a permissão no back-end (auth.js).
 */
export const SECOES = [
  {
    titulo: 'T.I.',
    permissao: 'admin',
    menu: [
      { para: '/admin', rotulo: 'Visão geral', icone: LayoutDashboard, fim: true },
      { para: '/admin/sistemas', rotulo: 'Sistemas', icone: LayoutGrid },
      { para: '/admin/categorias', rotulo: 'Categorias', icone: Tags },
      { para: '/admin/banners', rotulo: 'Banners', icone: Images },
      { para: '/admin/avisos', rotulo: 'Avisos', icone: Megaphone },
      { para: '/admin/temas', rotulo: 'Temas', icone: Sparkles },
      { para: '/admin/usuarios', rotulo: 'Usuários', icone: Users },
    ],
  },
  {
    titulo: 'RH',
    permissao: 'rh',
    menu: [
      { para: '/admin/rh', rotulo: 'Visão geral do RH', icone: IdCard, fim: true },
      { para: '/admin/rh/colaboradores', rotulo: 'Colaboradores', icone: Users },
      // a T.I. já tem "Avisos" na seção dela (é a mesma lista)
      { para: '/admin/rh/avisos', rotulo: 'Avisos', icone: Megaphone, ocultarPara: 'admin' },
      { para: '/admin/rh/factorial', rotulo: 'Factorial', icone: RefreshCw },
      { para: '/admin/rh/historico', rotulo: 'Histórico', icone: History },
    ],
  },
  {
    titulo: 'Marketing',
    permissao: 'marketing',
    // a T.I. já tem Banners e Avisos na seção dela (são as mesmas listas)
    menu: [
      { para: '/admin/marketing/banners', rotulo: 'Banners', icone: Images, ocultarPara: 'admin' },
      { para: '/admin/marketing/avisos', rotulo: 'Avisos', icone: Megaphone, ocultarPara: 'admin' },
    ],
  },
];

/** Seções (e itens) que o usuário pode ver. */
export function secoesDo(usuario) {
  return SECOES.filter((s) => usuario?.[s.permissao])
    .map((s) => ({ ...s, menu: s.menu.filter((item) => !(item.ocultarPara && usuario[item.ocultarPara])) }))
    .filter((s) => s.menu.length);
}

function Navegacao({ usuario, aoNavegar }) {
  const secoes = secoesDo(usuario);
  const comTitulo = secoes.length > 1; // quem só tem uma área não precisa do título da seção
  return (
    <nav className="flex flex-1 flex-col gap-4 px-3" aria-label="Painel administrativo">
      {secoes.map((secao) => (
        <div key={secao.titulo} className="flex flex-col gap-1">
          {comTitulo && (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">{secao.titulo}</p>
          )}
          {secao.menu.map(({ para, rotulo, icone: Icone, fim }) => (
        <NavLink
          key={para}
          to={para}
          end={fim}
          onClick={aoNavegar}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? 'bg-brand-soft text-brand-darker' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icone className={`size-5 ${isActive ? 'text-brand-dark' : 'text-gray-400'}`} aria-hidden />
              {rotulo}
            </>
          )}
        </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Lateral({ aoNavegar }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  async function sair() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-6">
        <img src="/images/logo_azul_laranja.png" alt="Tintomax" className="h-7" />
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-gray-500 uppercase">{usuario.admin ? 'Admin' : secoesDo(usuario).map((s) => s.titulo).join(' · ')}</span>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto py-4">
        <Navegacao usuario={usuario} aoNavegar={aoNavegar} />
        <div className="mt-4 px-3">
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900">
            <ExternalLink className="size-5 text-gray-400" aria-hidden />
            Ver o hub
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-gray-100 p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
          {usuario.iniciais}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">{usuario.nome}</p>
          <p className="text-xs text-gray-500 capitalize">{usuario.nivel}</p>
        </div>
        <button type="button" onClick={sair} aria-label="Sair" title="Sair" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
          <LogOut className="size-5" />
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const local = useLocation();

  useEffect(() => setMenuAberto(false), [local.pathname]);

  return (
    <FeedbackProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Lateral fixa (desktop) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 lg:block">
          <Lateral />
        </aside>

        {/* Gaveta (mobile) */}
        {menuAberto && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-gray-900/50" onClick={() => setMenuAberto(false)} />
            <aside className="relative h-full w-72 max-w-[85vw] shadow-xl">
              <button
                type="button"
                onClick={() => setMenuAberto(false)}
                aria-label="Fechar menu"
                className="absolute top-4 -right-12 rounded-lg p-2 text-white"
              >
                <X className="size-6" />
              </button>
              <Lateral aoNavegar={() => setMenuAberto(false)} />
            </aside>
          </div>
        )}

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur lg:hidden">
            <button type="button" onClick={() => setMenuAberto(true)} aria-label="Abrir menu" className="-ml-1 rounded-lg p-2 text-gray-600 hover:bg-gray-100">
              <Menu className="size-6" />
            </button>
            <img src="/images/logo_azul_laranja.png" alt="Tintomax" className="h-6" />
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Suspense fallback={<Carregando />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </FeedbackProvider>
  );
}
