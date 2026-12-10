/**
 * CONTROLADOR – Login y registro
 * Conecta la vista (login.html) con el modelo (authModel.js).
 */
(function () {
  const INICIO = '../../../index.html';
  const $ = (id) => document.getElementById(id);

  function mostrarMensaje(texto, tipo) {
    const caja = $('mensaje');
    caja.textContent = traducir(texto);
    caja.className = 'alert alert-' + (tipo === 'ok' ? 'success' : 'danger');
    caja.hidden = false;
  }
  const limpiarMensaje = () => { $('mensaje').hidden = true; };

  // Mensajes de Supabase más comunes, en español
  function traducir(msg) {
    const t = {
      'Invalid login credentials': 'Correo o contraseña incorrectos.',
      'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión.',
      'User already registered': 'Ya existe una cuenta con ese correo.'
    };
    return t[msg] || msg;
  }

  function cambiarTab(tab) {
    limpiarMensaje();
    const esLogin = tab === 'login';
    $('form-login').hidden = !esLogin;
    $('form-register').hidden = esLogin;
    $('tab-login').classList.toggle('active', esLogin);
    $('tab-register').classList.toggle('active', !esLogin);
  }

  function cargando(form, si) {
    const b = form.querySelector('button[type=submit]');
    b.disabled = si;
    b.dataset.txt = b.dataset.txt || b.textContent;
    b.textContent = si ? 'Procesando…' : b.dataset.txt;
  }

  $('tab-login').addEventListener('click', (e) => { e.preventDefault(); cambiarTab('login'); });
  $('tab-register').addEventListener('click', (e) => { e.preventDefault(); cambiarTab('register'); });

  // Si ya hay sesión activa, ir directo al inicio
  AuthModel.getSession().then((s) => { if (s) location.replace(INICIO); });

  // ---- Iniciar sesión ----
  $('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    limpiarMensaje();
    cargando(e.target, true);
    const { error } = await AuthModel.signIn($('login-email').value.trim(), $('login-password').value);
    cargando(e.target, false);
    if (error) return mostrarMensaje(error.message, 'error');
    location.href = INICIO;
  });

  // ---- Registrarse ----
  $('form-register').addEventListener('submit', async (e) => {
    e.preventDefault();
    limpiarMensaje();
    const nombre = $('reg-nombre').value.trim();
    const email = $('reg-email').value.trim();
    const password = $('reg-password').value;

    if (password.length < 6) return mostrarMensaje('La contraseña debe tener mínimo 6 caracteres.', 'error');
    if (password !== $('reg-confirm').value) return mostrarMensaje('Las contraseñas no coinciden.', 'error');

    cargando(e.target, true);
    const { data, error } = await AuthModel.signUp(email, password, nombre);
    cargando(e.target, false);
    if (error) return mostrarMensaje(error.message, 'error');

    if (data.session) {
      location.href = INICIO;
    } else {
      cambiarTab('login');
      mostrarMensaje('Cuenta creada. Revisa tu correo para confirmarla e inicia sesión.', 'ok');
    }
  });
})();
