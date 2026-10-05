import { ESTAMPA_ANO_NOVO, ESTAMPA_NATAL, ESTAMPA_PASCOA } from './estampas';
import { EfeitoAnoNovo, EfeitoNatal, EfeitoPascoa } from './Efeitos';
import { CoelhoCorrendo, TrenoPapaiNoel } from './Personagens';
import OvosPendurados from './OvosPendurados';
import ArvoreNatal from './ArvoreNatal';
import FogosCabecalho from './Fogos';
import SacoPresentes from './SacoPresentes';

/**
 * Temas comemorativos. O cabeçalho e o rodapé ficam sempre na cor da marca;
 * o tema muda o fundo da página, a mensagem do rodapé e pode ter um
 * personagem atravessando o cabeçalho.
 * As regras de data ficam no backend (backend/src/temas.js) — um tema novo
 * precisa existir nos dois lugares.
 *
 * - fundo: degradê bem claro (classes Tailwind)
 * - estampa: SVG repetido por cima do degradê (ver estampas.js)
 * - Efeito: enfeites caindo devagar atrás do conteúdo, se "efeitos" estiver ligado
 * - Personagem: animação no cabeçalho (coelho, trenó, fogos), se "efeitos" estiver ligado
 * - Pendentes: enfeites pendurados logo abaixo do cabeçalho (ovos)
 * - Cenario / CenarioDireita: ilustrações nos cantos inferiores, em telas largas
 *   (árvore à esquerda, saco de presentes clicável à direita)
 */
export const TEMAS = {
  pascoa: {
    nome: 'Páscoa',
    emoji: '🐰',
    descricao: 'Coelho correndo no topo, ovos pendurados que balançam ao passar o mouse e fundo pastel.',
    periodoAuto: 'Calculado todo ano: 2 semanas antes do domingo de Páscoa até a segunda-feira seguinte.',
    mensagemPadrao: '🐰 Feliz Páscoa! 🥚',
    fundo: 'bg-linear-to-b from-pink-50 via-violet-50 to-sky-50',
    estampa: ESTAMPA_PASCOA,
    Efeito: EfeitoPascoa,
    Personagem: CoelhoCorrendo,
    Pendentes: OvosPendurados,
  },
  natal: {
    nome: 'Natal',
    emoji: '🎄',
    descricao: 'Papai Noel no trenó cruzando o topo, árvore com galões Lukscolor e Futura, saco de presentes surpresa e neve no fundo.',
    periodoAuto: 'Todo ano de 01/12 a 26/12.',
    mensagemPadrao: '🎄 Feliz Natal! 🎅',
    fundo: 'bg-linear-to-b from-sky-50 via-slate-50 to-rose-50',
    estampa: ESTAMPA_NATAL,
    Efeito: EfeitoNatal,
    Personagem: TrenoPapaiNoel,
    Cenario: ArvoreNatal,
    CenarioDireita: SacoPresentes,
  },
  'ano-novo': {
    nome: 'Ano Novo',
    emoji: '🎆',
    descricao: 'Fogos de artifício estourando no topo e brilhos dourados no fundo.',
    periodoAuto: 'Todo ano de 27/12 a 06/01.',
    mensagemPadrao: '🎆 Feliz Ano Novo! 🥂',
    fundo: 'bg-linear-to-b from-amber-50 via-white to-violet-50',
    estampa: ESTAMPA_ANO_NOVO,
    Efeito: EfeitoAnoNovo,
    Personagem: FogosCabecalho,
  },
};

/** Visual normal do hub, sem tema. */
export const TEMA_PADRAO = {};
