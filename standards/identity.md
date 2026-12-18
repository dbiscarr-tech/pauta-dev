# Identidad

Contraseñas, inicio de sesión y aprovisionamiento de usuarios. Formato y estados: `README.md`.

### Contraseñas
- Estándar: NIST SP 800-63B · Estado: adoptado (2026-09-29)
- Cuándo se exige: siempre
- Descartado: —
- Implementación: en el kit (RQ-021)
- Verificación: los tests del kit

### Inicio de sesión externo
- Estándar: OpenID Connect con código y PKCE, según RFC 9700 (buenas prácticas de seguridad de OAuth 2.0) · Estado: adoptado (2026-09-29)
- Cuándo se exige: la primera integración con Google o Microsoft
- Descartado: SAML (solo si un cliente lo exige); emisores multiinquilino de Microsoft (`/common`, `/organizations`); alta automática de usuarios (el administrador los crea)
- Implementación: adaptador OIDC del kit compartido, sobre `openid-client`: firma del ID token verificada contra el JWKS, dominios permitidos y, con Google, el claim `hd` con dominios obligatorios; pistas en la ida (`login_hint`, `prompt`, `hd`), cierre de sesión en el proveedor (`logoutUrl`, RP-Initiated Logout) y elección del proveedor por el correo (`findProviderByEmail`); botones de inicio de sesión en el kit de UI compartido
- Verificación: los tests del kit contra un proveedor falso con claves reales (firma, emisor, audiencia, vencimiento, `nonce`, `state`, PKCE, dominios) las pistas, el cierre de sesión con y sin `end_session_endpoint`, y el botón (enlace, texto visible, ícono `aria-hidden`, foco y alto táctil); y, en cada app, un inicio de sesión contra su proveedor de desarrollo (Dex) y el botón en claro, oscuro y teléfono

### Passkeys y MFA
- Estándar: WebAuthn; TOTP (RFC 6238) · Estado: en evaluación (2026-09-29)
- Cuándo se exige: plan empresa o datos sensibles
- Descartado: —
- Implementación: —
- Verificación: —

### Aprovisionamiento de usuarios
- Estándar: SCIM 2.0 · Estado: descartado por ahora (2026-09-29)
- Cuándo se exige: cuando un cliente empresa lo pida
- Descartado: —
- Implementación: —
- Verificación: —
