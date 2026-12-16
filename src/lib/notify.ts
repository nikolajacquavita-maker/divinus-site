import "server-only";

/**
 * Avisa o admin por e-mail (Resend). Sem as variáveis configuradas, só
 * registra no log: o cadastro nunca falha por causa do aviso.
 */
export async function notificarAdmin(assunto: string, linhas: string[]) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.warn("Aviso por e-mail não configurado:", assunto);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM_EMAIL || "Divinus <onboarding@resend.dev>",
        to,
        subject: assunto,
        text: [...linhas, "", "Revisar: https://divinusbr.com/admin"].join("\n"),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Falha no aviso por e-mail:", res.status, await res.text());
  } catch (err) {
    console.error("Falha no aviso por e-mail:", err);
  }
}
