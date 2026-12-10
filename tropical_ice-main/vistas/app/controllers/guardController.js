/**
 * CONTROLADOR – Guardián de páginas protegidas
 * Si no hay sesión, redirige al login. Si hay, muestra la página.
 * Cada página espera a `sesionLista` antes de pintar su contenido.
 */
window.sesionLista = (async function () {
  const LOGIN = 'app/views/auth/login.html';
  const session = await AuthModel.getSession();

  if (!session) {
    location.replace(LOGIN);
    return null;
  }

  const user = session.user;
  window.usuarioActual = {
    id: user.id,
    email: user.email,
    nombre: (user.user_metadata && user.user_metadata.nombre) || user.email.split('@')[0],
    creado: user.created_at
  };

  // Cierre de sesión (el botón lo pinta layout() en app.js)
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#btn-logout')) return;
    await AuthModel.signOut();
    location.replace(LOGIN);
  });

  document.body.classList.remove('invisible');
  return window.usuarioActual;
})();
