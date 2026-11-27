/**
 * ============================================================================
 * GUARDIA DE RUTAS PROTEGIDAS (/admin -> redirige a /login si no hay sesión)
 * ============================================================================
 */

(function () {
  function getLoginPath(reason) {
    const base = "/login";
    return reason ? `${base}?reason=${encodeURIComponent(reason)}` : base;
  }

  async function requireAdminSession() {
    if (!window.PortfolioSupabase || !window.PortfolioSupabase.isConfigured()) {
      window.location.replace(getLoginPath("unconfigured"));
      return null;
    }

    const client = window.PortfolioSupabase.getClient();
    if (!client) {
      window.location.replace(getLoginPath("sdk_error"));
      return null;
    }

    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData || !sessionData.session) {
        window.location.replace(getLoginPath("auth_required"));
        return null;
      }

      // Verificación criptográfica contra el servidor de Supabase Auth
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError || !userData || !userData.user) {
        await client.auth.signOut();
        window.location.replace(getLoginPath("session_expired"));
        return null;
      }

      // Escuchar cierre de sesión o expiración en tiempo real
      client.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          window.location.replace(getLoginPath("signed_out"));
        }
      });

      return { client, user: userData.user, session: sessionData.session };
    } catch (err) {
      console.error("[AuthGuard] Error verificando sesión:", err);
      window.location.replace(getLoginPath("auth_required"));
      return null;
    }
  }

  async function redirectIfAuthenticated(destination = "/admin") {
    if (!window.PortfolioSupabase || !window.PortfolioSupabase.isConfigured()) {
      return false;
    }

    const client = window.PortfolioSupabase.getClient();
    if (!client) return false;

    try {
      const { data: sessionData } = await client.auth.getSession();
      if (sessionData && sessionData.session) {
        const { data: userData, error } = await client.auth.getUser();
        if (!error && userData && userData.user) {
          window.location.replace(destination);
          return true;
        }
      }
    } catch (_) {
      // Continuar en /login
    }
    return false;
  }

  window.PortfolioAuthGuard = {
    requireAdminSession,
    redirectIfAuthenticated
  };
})();
