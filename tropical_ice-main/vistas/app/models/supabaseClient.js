/**
 * MODELO – Cliente de Supabase
 * Crea una única conexión usando las credenciales de config/config.js
 */
(function () {
  const cfg = window.APP_CONFIG || {};
  if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes('TU-PROYECTO')) {
    alert('Falta configurar Supabase: edita vistas/config/config.js con tu URL y tu publishable key.');
  }
  const { createClient } = window.supabase;
  window.sb = createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
})();
