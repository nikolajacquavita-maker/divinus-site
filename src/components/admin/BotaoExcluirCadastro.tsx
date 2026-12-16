"use client";

export function BotaoExcluirCadastro({ nome, action }: { nome: string; action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        const pergunta = `Excluir o cadastro de ${nome}? Grupos e perfis dessa pessoa também serão apagados. Não dá para desfazer.`;
        if (!window.confirm(pergunta)) e.preventDefault();
      }}
    >
      <button className="w-full border border-border px-3 py-1.5 text-xs label-caps text-muted-foreground hover:border-red-400 hover:text-red-400">
        Excluir
      </button>
    </form>
  );
}
