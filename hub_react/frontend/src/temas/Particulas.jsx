import { useMemo } from 'react';

/**
 * Enfeites caindo devagar no FUNDO da página: ficam atrás dos ícones e de
 * todo o conteúdo (-z-10), não capturam cliques e somem para quem prefere
 * menos movimento. `renderizar(i)` devolve o conteúdo de cada enfeite.
 */
export default function Particulas({ quantidade = 20, duracao = [18, 32], tamanho = [5, 9], giro = 0, renderizar }) {
  const itens = useMemo(
    () =>
      Array.from({ length: quantidade }, (_, i) => {
        const r = () => Math.random();
        return {
          i,
          left: `${r() * 100}%`,
          size: tamanho[0] + r() * (tamanho[1] - tamanho[0]),
          duration: duracao[0] + r() * (duracao[1] - duracao[0]),
          delay: -r() * duracao[1], // negativo: já começa espalhado pela tela
          deriva: `${(r() - 0.5) * 80}px`,
          giro: `${(r() - 0.5) * giro * 2}deg`,
        };
      }),
    [quantidade, duracao, tamanho, giro],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden">
      {itens.map((p) => (
        <span
          key={p.i}
          className="absolute top-0 animate-cair"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--deriva': p.deriva,
            '--giro': p.giro,
          }}
        >
          {renderizar(p.i, p.size)}
        </span>
      ))}
    </div>
  );
}
