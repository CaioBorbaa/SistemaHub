import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, queryOne } from '../db.js';
import { ehNivelAdmin } from '../config.js';
import { dadosDaSessao, usuarioPublico } from '../auth.js';
import { HttpError, ipDoCliente, somenteDigitos } from '../util.js';

const router = Router();

// Limite simples de tentativas do login administrativo, por IP (em memória).
const tentativas = new Map();
const JANELA_MS = 15 * 60 * 1000;
const MAX_TENTATIVAS = 10;

function verificarLimite(ip) {
  const agora = Date.now();
  const registro = tentativas.get(ip);
  if (!registro || agora - registro.inicio > JANELA_MS) {
    tentativas.set(ip, { inicio: agora, total: 1 });
    return;
  }
  registro.total += 1;
  if (registro.total > MAX_TENTATIVAS) {
    throw new HttpError(429, 'Muitas tentativas. Aguarde alguns minutos e tente novamente.');
  }
}

async function registrarLogin(usuarioId, ip) {
  try {
    await query('INSERT INTO login_log (usuario_id, ip) VALUES (?, ?)', [usuarioId, ip]);
  } catch (erro) {
    // O login não pode falhar por causa da estatística (ex.: migração ainda não aplicada).
    console.warn('Não foi possível registrar o login:', erro.message);
  }
}

router.get('/me', (req, res) => {
  res.json({ usuario: usuarioPublico(req) });
});

// Login dos colaboradores: somente CPF (mesmo comportamento do sistema original).
router.post('/login', async (req, res) => {
  const cpf = somenteDigitos(req.body?.cpf);
  if (cpf.length !== 11) throw new HttpError(400, 'Informe um CPF com 11 dígitos.');

  const usuario = await queryOne(
    'SELECT id, nome_completo, nivel_acesso FROM usuarios WHERE cpf = ? AND ativo = 1',
    [cpf],
  );
  if (!usuario) throw new HttpError(401, 'CPF não encontrado ou inativo. Por favor, contate o RH.');

  req.session.usuario = dadosDaSessao(usuario);
  req.session.admin = false;
  await registrarLogin(usuario.id, ipDoCliente(req));
  res.json({ usuario: usuarioPublico(req) });
});

// Login do painel: CPF + senha, apenas para níveis administrativos.
router.post('/admin/login', async (req, res) => {
  const ip = ipDoCliente(req);
  verificarLimite(ip);

  const cpf = somenteDigitos(req.body?.cpf);
  const senha = String(req.body?.senha ?? '');
  const invalido = new HttpError(401, 'CPF ou senha inválidos.');
  if (cpf.length !== 11 || !senha) throw invalido;

  const usuario = await queryOne(
    'SELECT id, nome_completo, nivel_acesso, senha_hash FROM usuarios WHERE cpf = ? AND ativo = 1',
    [cpf],
  );
  if (!usuario?.senha_hash || !ehNivelAdmin(usuario.nivel_acesso)) throw invalido;
  if (!(await bcrypt.compare(senha, usuario.senha_hash))) throw invalido;

  tentativas.delete(ip);
  req.session.usuario = dadosDaSessao(usuario);
  req.session.admin = true;
  await registrarLogin(usuario.id, ip);
  res.json({ usuario: usuarioPublico(req) });
});

router.post('/logout', (req, res) => {
  req.session = null;
  res.status(204).end();
});

export default router;
