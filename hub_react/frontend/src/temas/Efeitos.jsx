import Particulas from './Particulas';

// Enfeites que caem devagar no fundo (só quando "efeitos animados" está ligado).

const PASTEIS = ['#fbcfe8', '#ddd6fe', '#bbf7d0', '#fef08a', '#bae6fd'];

export function EfeitoPascoa() {
  return (
    <Particulas
      quantidade={16}
      duracao={[22, 38]}
      tamanho={[7, 11]}
      giro={90}
      renderizar={(i) => (
        <span className="block h-full w-[78%] rounded-[50%_50%_50%_50%/60%_60%_40%_40%]" style={{ background: PASTEIS[i % PASTEIS.length] }} />
      )}
    />
  );
}

export function EfeitoNatal() {
  return (
    <Particulas
      quantidade={32}
      duracao={[16, 30]}
      tamanho={[4, 8]}
      renderizar={() => <span className="block size-full rounded-full bg-sky-200/80" />}
    />
  );
}

export function EfeitoAnoNovo() {
  return (
    <Particulas
      quantidade={18}
      duracao={[20, 34]}
      tamanho={[8, 13]}
      giro={180}
      renderizar={(i) => (
        <svg viewBox="-10 -10 20 20" className="size-full">
          <path d="M0 -10 Q0 0 10 0 Q0 0 0 10 Q0 0 -10 0 Q0 0 0 -10 Z" fill={i % 3 ? '#fcd34d' : '#c4b5fd'} opacity="0.75" />
        </svg>
      )}
    />
  );
}
