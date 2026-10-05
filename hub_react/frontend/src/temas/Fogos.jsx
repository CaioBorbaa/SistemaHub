// Fogos de artifício no cabeçalho (Ano Novo): um foguete sobe e estoura em
// faíscas, em pontos e tempos diferentes. Cores claras para aparecer bem
// sobre o laranja da marca.

const FOGOS = [
  { x: '4%', y: '40%', cor: '#fef08a', duracao: 3.2, atraso: 0, raio: 30 },
  { x: '16%', y: '30%', cor: '#f9a8d4', duracao: 3.8, atraso: -1.4, raio: 26, soDesktop: true },
  { x: '27%', y: '52%', cor: '#a5f3fc', duracao: 3.5, atraso: -2.6, raio: 24 },
  { x: '38%', y: '28%', cor: '#ffffff', duracao: 4.2, atraso: -0.9, raio: 22, soDesktop: true },
  { x: '62%', y: '30%', cor: '#c4b5fd', duracao: 3.6, atraso: -2.0, raio: 24, soDesktop: true },
  { x: '73%', y: '50%', cor: '#fef08a', duracao: 3.3, atraso: -0.4, raio: 28 },
  { x: '84%', y: '32%', cor: '#bbf7d0', duracao: 3.9, atraso: -3.1, raio: 26, soDesktop: true },
  { x: '96%', y: '44%', cor: '#f9a8d4', duracao: 3.4, atraso: -1.7, raio: 30 },
];

const FAISCAS = 18;

function Fogo({ fogo, estatico }) {
  const tempo = (extra = 0) => ({ animationDuration: `${fogo.duracao}s`, animationDelay: `${fogo.atraso + extra}s` });
  const brilho = { background: fogo.cor, boxShadow: `0 0 5px ${fogo.cor}, 0 0 1px white` };

  return (
    <div className={`absolute ${fogo.soDesktop && !estatico ? 'hidden md:block' : ''}`} style={{ left: fogo.x, top: fogo.y }}>
      {!estatico && (
        <>
          {/* foguete subindo */}
          <span className="absolute -left-px top-0 h-3.5 w-0.5 animate-foguete rounded-full bg-linear-to-t from-transparent to-white" style={tempo()} />
          {/* clarão no estouro */}
          <span className="absolute -top-2 -left-2 size-4 animate-clarao rounded-full" style={{ ...tempo(), background: `radial-gradient(circle, ${fogo.cor}, transparent 70%)` }} />
        </>
      )}
      {/* anel interno de faíscas brancas */}
      {Array.from({ length: 10 }, (_, i) => {
        const angulo = 36 * i + 18;
        const distancia = fogo.raio * 0.5;
        return (
          <span
            key={`i${i}`}
            className={`absolute top-0 left-0 -mt-px h-0.5 w-1.5 origin-left rounded-full bg-white ${estatico ? '' : 'animate-faisca'}`}
            style={{
              '--a': `${angulo}deg`,
              '--d': `${distancia}px`,
              ...(estatico ? { transform: `rotate(${angulo}deg) translateX(${distancia * 0.6}px)` } : tempo(0.05)),
            }}
          />
        );
      })}
      {/* faíscas coloridas */}
      {Array.from({ length: FAISCAS }, (_, i) => {
        const angulo = (360 / FAISCAS) * i + (i % 2 ? 6 : 0);
        const distancia = fogo.raio * (i % 3 === 0 ? 1 : 0.8);
        return (
          <span
            key={i}
            className={`absolute top-0 left-0 -mt-px h-[2.5px] w-2.5 origin-left rounded-full ${estatico ? '' : 'animate-faisca'}`}
            style={{
              ...brilho,
              '--a': `${angulo}deg`,
              '--d': `${distancia}px`,
              ...(estatico ? { transform: `rotate(${angulo}deg) translateX(${distancia * 0.6}px)` } : tempo()),
            }}
          />
        );
      })}
    </div>
  );
}

export default function FogosCabecalho({ estatico = false }) {
  const lista = estatico ? [FOGOS[0], FOGOS[2], FOGOS[4]].map((f, i) => ({ ...f, x: `${60 + i * 14}%`, y: '50%', raio: 14 })) : FOGOS;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none motion-reduce:hidden">
      {lista.map((f) => (
        <Fogo key={f.x} fogo={f} estatico={estatico} />
      ))}
    </div>
  );
}
