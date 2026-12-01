import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import Carregando from '../components/Carregando';
import BannerCarrossel from '../components/BannerCarrossel';
import AvisoModal from '../components/AvisoModal';
import CardSistema, { GRADE_SISTEMAS } from '../components/CardSistema';

const GERAL = 'geral';
const ehGeral = (secao) => secao.nome.trim().toLowerCase() === GERAL;

function BotaoFiltro({ ativo, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      className={`rounded-lg px-5 py-3 text-base font-bold capitalize transition-all duration-200 sm:px-8 sm:py-4 sm:text-lg ${
        ativo ? 'scale-105 bg-blue-600 text-white shadow-lg' : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function Secao({ titulo, links }) {
  return (
    <section className="mb-12 animate-fade-in">
      <h2 className="mb-8 text-2xl font-bold text-gray-800 capitalize sm:text-3xl">{titulo}</h2>
      <div className={GRADE_SISTEMAS}>
        {links.map((link) => (
          <CardSistema key={link.id} link={link} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { dados, erro, carregando } = useApi('/hub');
  const [filtro, setFiltro] = useState(GERAL);
  const [geralAberto, setGeralAberto] = useState(true);

  const secoes = dados?.secoes ?? [];
  const geral = secoes.find(ehGeral);
  const categorias = secoes.filter((s) => !ehGeral(s));
  const categoriaAtiva = categorias.find((c) => c.id === filtro);

  function escolher(novoFiltro) {
    setFiltro(novoFiltro);
    setGeralAberto(novoFiltro === GERAL);
  }

  if (carregando) return <Carregando />;

  return (
    <>
      <BannerCarrossel banners={dados?.banners ?? []} />
      {dados?.aviso && <AvisoModal aviso={dados.aviso} />}

      <main className="container mx-auto flex-1 px-4 py-8 sm:px-6">
        {erro && (
          <div role="alert" className="mx-auto mb-8 max-w-2xl rounded-lg border-l-4 border-red-500 bg-red-100 px-4 py-3 text-red-700">
            Não foi possível carregar os sistemas: {erro.message}
          </div>
        )}

        {/* Botões de categoria */}
        <nav aria-label="Categorias" className="mb-10 flex flex-wrap justify-center gap-3 sm:gap-4">
          <BotaoFiltro ativo={filtro === GERAL} onClick={() => escolher(GERAL)}>
            Geral
          </BotaoFiltro>
          {categorias.map((c) => (
            <BotaoFiltro key={c.id} ativo={filtro === c.id} onClick={() => escolher(c.id)}>
              {c.nome}
            </BotaoFiltro>
          ))}
        </nav>

        {categoriaAtiva ? (
          <div key={categoriaAtiva.id}>
            {/* "Geral" recolhível dentro das outras abas */}
            {geral && (
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => setGeralAberto((v) => !v)}
                  aria-expanded={geralAberto}
                  className="flex w-full items-center justify-between rounded-lg bg-gray-200 px-6 py-4 text-left transition-colors duration-200 hover:bg-gray-300"
                >
                  <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">Geral</h2>
                  <ChevronDown className={`size-6 transition-transform duration-200 ${geralAberto ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {geralAberto && (
                  <div className={`${GRADE_SISTEMAS} animate-fade-in pt-6`}>
                    {geral.links.map((link) => (
                      <CardSistema key={link.id} link={link} />
                    ))}
                  </div>
                )}
              </div>
            )}
            <Secao titulo={categoriaAtiva.nome} links={categoriaAtiva.links} />
          </div>
        ) : geral ? (
          <Secao titulo="Geral" links={geral.links} />
        ) : (
          !erro && <p className="py-12 text-center text-gray-500">Nenhum sistema cadastrado ainda.</p>
        )}
      </main>
    </>
  );
}
