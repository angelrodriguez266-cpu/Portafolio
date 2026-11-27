/**
 * ============================================================================
 * LÓGICA DE INICIO DE SESIÓN SEGURO (/login)
 * - Autenticación exclusiva con correo y contraseña vía Supabase Auth
 * - Sin registro público
 * - Redirección automática a /admin si ya existe sesión válida
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-submit-btn");
  const submitText = document.getElementById("login-submit-text");
  const togglePwBtn = document.getElementById("toggle-password-btn");
  const alertBox = document.getElementById("auth-alert");
  const alertText = document.getElementById("auth-alert-text");

  function showAlert(message, type = "error") {
    if (!alertBox || !alertText) return;
    alertBox.className = `auth-alert visible ${type}`;
    alertText.textContent = message;
  }

  function clearAlert() {
    if (!alertBox || !alertText) return;
    alertBox.className = "auth-alert";
    alertText.textContent = "";
  }

  // Mostrar aviso contextual según parámetro ?reason=...
  const params = new URLSearchParams(window.location.search);
  const reason = params.get("reason");

  if (!window.PortfolioSupabase || !window.PortfolioSupabase.isConfigured()) {
    showAlert(
      "Configuración pendiente: agrega SUPABASE_URL y SUPABASE_ANON_KEY en tu archivo .env (o en Vercel) y ejecuta npm run build.",
      "warning"
    );
  } else {
    // Si ya tiene sesión activa válida, ir directo a /admin
    const redirected = await window.PortfolioAuthGuard.redirectIfAuthenticated("/admin");
    if (redirected) return;

    if (reason === "auth_required") {
      showAlert("Inicia sesión como administrador para acceder al panel CMS.", "info");
    } else if (reason === "session_expired") {
      showAlert("Tu sesión ha expirado. Vuelve a iniciar sesión.", "warning");
    } else if (reason === "signed_out") {
      showAlert("Has cerrado sesión correctamente.", "info");
    }
  }

  if (togglePwBtn && passwordInput) {
    togglePwBtn.addEventListener("click", () => {
      const isPw = passwordInput.type === "password";
      passwordInput.type = isPw ? "text" : "password";
    });
  }

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();

    if (!window.PortfolioSupabase || !window.PortfolioSupabase.isConfigured()) {
      showAlert(
        "No se encontraron las variables SUPABASE_URL y SUPABASE_ANON_KEY. Configúralas antes de iniciar sesión.",
        "warning"
      );
      return;
    }

    const email = (emailInput.value || "").trim();
    const password = passwordInput.value || "";

    if (!email || !password) {
      showAlert("Por favor ingresa tu correo electrónico y contraseña.", "error");
      return;
    }

    const client = window.PortfolioSupabase.getClient();
    if (!client) {
      showAlert("No fue posible inicializar el cliente de Supabase.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitText.textContent = "Verificando credenciales...";

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error || !data || !data.session) {
        const rawMsg = (error && error.message) || "";
        let friendlyMsg = "Credenciales inválidas. Verifica tu correo y contraseña.";
        if (/email not confirmed/i.test(rawMsg)) {
          friendlyMsg = "El usuario aún no tiene el correo confirmado en Supabase Auth (marca 'Auto Confirm User' al crearlo).";
        } else if (/too many requests|rate limit/i.test(rawMsg)) {
          friendlyMsg = "Demasiados intentos seguidos. Espera un momento antes de volver a intentar.";
        }
        showAlert(friendlyMsg, "error");
        submitBtn.disabled = false;
        submitText.textContent = "Entrar al panel";
        return;
      }

      submitText.textContent = "Acceso concedido...";
      window.location.replace("/admin");
    } catch (err) {
      showAlert("Error de red al conectar con Supabase Auth. Revisa tu conexión.", "error");
      submitBtn.disabled = false;
      submitText.textContent = "Entrar al panel";
    }
  });
});
