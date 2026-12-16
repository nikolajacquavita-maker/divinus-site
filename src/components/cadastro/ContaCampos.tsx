import { CAMPO, ROTULO } from "./estilos";

export function CpfTelefoneCampos({ pedirCpf = true }: { pedirCpf?: boolean }) {
  return (
    <>
      {pedirCpf && (
        <div>
          <label className={ROTULO}>CPF</label>
          <input
            type="text"
            name="cpf"
            required
            inputMode="numeric"
            placeholder="000.000.000-00"
            pattern="[\d.\-]{11,14}"
            title="Digite os 11 números do CPF"
            className={CAMPO}
          />
        </div>
      )}
      <div>
        <label className={ROTULO}>Telefone</label>
        <input type="tel" name="telefone" required autoComplete="tel" placeholder="(00) 00000-0000" className={CAMPO} />
      </div>
    </>
  );
}

export function AceiteCampo() {
  return (
    <label className="flex items-start gap-3 text-xs text-muted-foreground">
      <input type="checkbox" name="aceite" required className="mt-0.5" />
      <span>
        Li a{" "}
        <a href="/politica-de-privacidade" target="_blank" className="text-accent hover:underline">
          Política de Privacidade
        </a>{" "}
        e autorizo o uso dos meus dados, incluindo informações ligadas à minha fé.
      </span>
    </label>
  );
}

export function ContaCampos() {
  return (
    <>
      <div>
        <label className={ROTULO}>Seu nome</label>
        <input type="text" name="name" required minLength={2} autoComplete="name" className={CAMPO} />
      </div>
      <div>
        <label className={ROTULO}>E-mail</label>
        <input type="email" name="email" required autoComplete="email" className={CAMPO} />
      </div>
      <CpfTelefoneCampos />
      <div>
        <label className={ROTULO}>Senha</label>
        <input type="password" name="password" required minLength={8} autoComplete="new-password" className={CAMPO} />
        <p className="mt-1 text-xs text-muted-foreground">Pelo menos 8 caracteres.</p>
      </div>
    </>
  );
}
