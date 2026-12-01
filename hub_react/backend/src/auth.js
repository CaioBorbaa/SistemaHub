import { queryOne } from './db.js';
import { ehNivelAdmin, ehNivelMarketing, ehNivelRh } from './config.js';
import { iniciais } from './util.js';

/** Dados do usuário guardados no cookie de sessão. */
export function dadosDaSessao(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome_completo,
    nivel: usuario.nivel_acesso,
    iniciais: iniciais(usuario.nome_completo),
  };
}

/** Formato devolvido ao front-end em /auth/me e nos logins. */
export function usuarioPublico(req) {
  const u = req.session?.usuario;
  if (!u) return null;
  return {
    ...u,
    admin: Boolean(req.session.admin),
    // a T.I. também vê as telas do RH (suporte), sem precisar de outro login
    rh: Boolean(req.session.rh || req.session.admin),
    // idem para as telas do Marketing
    marketing: Boolean(req.session.marketing || req.session.admin),
    // tem alguma área liberada no painel administrativo (/admin)?
    painel: Boolean(req.session.admin || req.session.rh || req.session.marketing),
    podeAdministrar: ehNivelAdmin(u.nivel),
    podeRh: ehNivelRh(u.nivel) || ehNivelAdmin(u.nivel),
    podeMarketing: ehNivelMarketing(u.nivel) || ehNivelAdmin(u.nivel),
  };
}

export function exigeLogin(req, res, next) {
  if (!req.session?.usuario) return res.status(401).json({ erro: 'Sessão expirada. Faça login novamente.' });
  next();
}

/**
 * Exige sessão administrativa (CPF + senha) e confere no banco se o usuário
 * continua ativo e com nível de administrador, para que uma remoção de acesso
 * tenha efeito imediato mesmo com o cookie ainda válido.
 */
export async function exigeAdmin(req, res, next) {
  const u = req.session?.usuario;
  if (!u) return res.status(401).json({ erro: 'Sessão expirada. Faça login novamente.' });
  if (!req.session.admin) return res.status(403).json({ erro: 'Acesso restrito ao setor de T.I.' });

  const atual = await queryOne('SELECT nivel_acesso FROM usuarios WHERE id = ? AND ativo = 1', [u.id]);
  if (!atual || !ehNivelAdmin(atual.nivel_acesso)) {
    req.session = null;
    return res.status(401).json({ erro: 'Seu acesso administrativo foi removido.' });
  }
  next();
}

/** Telas do RH no painel: sessão aberta no login do painel, conferida no banco a cada chamada. */
export async function exigeRh(req, res, next) {
  const u = req.session?.usuario;
  if (!u) return res.status(401).json({ erro: 'Sessão expirada. Faça login novamente.' });
  if (!req.session.rh && !req.session.admin) return res.status(403).json({ erro: 'Acesso restrito ao RH.' });

  const atual = await queryOne('SELECT nivel_acesso FROM usuarios WHERE id = ? AND ativo = 1', [u.id]);
  if (!atual || !(ehNivelRh(atual.nivel_acesso) || ehNivelAdmin(atual.nivel_acesso))) {
    req.session = null;
    return res.status(401).json({ erro: 'Seu acesso às telas do RH foi removido.' });
  }
  next();
}

/** Telas do Marketing no painel (banners e avisos): Marketing e T.I., conferido no banco a cada chamada. */
export async function exigeMarketing(req, res, next) {
  const u = req.session?.usuario;
  if (!u) return res.status(401).json({ erro: 'Sessão expirada. Faça login novamente.' });
  if (!req.session.marketing && !req.session.admin) return res.status(403).json({ erro: 'Acesso restrito ao Marketing.' });

  const atual = await queryOne('SELECT nivel_acesso FROM usuarios WHERE id = ? AND ativo = 1', [u.id]);
  if (!atual || !(ehNivelMarketing(atual.nivel_acesso) || ehNivelAdmin(atual.nivel_acesso))) {
    req.session = null;
    return res.status(401).json({ erro: 'Seu acesso às telas do Marketing foi removido.' });
  }
  next();
}
