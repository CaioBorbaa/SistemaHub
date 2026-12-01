/** Primeira tela do painel administrativo que o usuário pode ver, conforme o perfil. */
export function inicioDoPainel(usuario) {
  if (usuario?.admin) return '/admin';
  if (usuario?.rh) return '/admin/rh';
  if (usuario?.marketing) return '/admin/marketing/banners';
  return '/';
}
