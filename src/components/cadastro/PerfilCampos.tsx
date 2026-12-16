import { LocalCampos } from "./LocalCampos";
import { CAMPO, ROTULO } from "./estilos";
import type { IgrejaOpcao } from "@/lib/types";

export function IgrejaCampos() {
  return (
    <>
      <div>
        <label className={ROTULO}>Nome da igreja</label>
        <input type="text" name="nome_perfil" required className={CAMPO} />
      </div>
      <div>
        <label className={ROTULO}>Tradição</label>
        <select name="tradicao" required defaultValue="" className={CAMPO}>
          <option value="" disabled>
            Selecione
          </option>
          <option value="catolica">Católica</option>
          <option value="evangelica">Evangélica</option>
          <option value="espirita">Espírita</option>
          <option value="outra">Outra</option>
        </select>
      </div>
      <div>
        <label className={ROTULO}>CNPJ (se tiver)</label>
        <input type="text" name="cnpj" inputMode="numeric" placeholder="00.000.000/0000-00" className={CAMPO} />
      </div>
      <LocalCampos />
      <div>
        <label className={ROTULO}>Endereço completo</label>
        <input type="text" name="endereco" required placeholder="Rua, número, bairro, CEP" className={CAMPO} />
      </div>
      <div>
        <label className={ROTULO}>Horários de culto ou missa</label>
        <textarea name="horarios" required rows={3} placeholder="Ex: Domingos às 9h e 19h" className={CAMPO} />
      </div>
      <div>
        <label className={ROTULO}>Sobre a igreja</label>
        <textarea name="resumo" required rows={5} className={CAMPO} />
      </div>
    </>
  );
}

export function LiderCampos({ igrejas }: { igrejas: IgrejaOpcao[] }) {
  return (
    <>
      <div>
        <label className={ROTULO}>Nome como aparece no perfil</label>
        <input type="text" name="nome_perfil" required placeholder="Ex: Pe. João Silva" className={CAMPO} />
      </div>
      <div>
        <label className={ROTULO}>Função</label>
        <select name="funcao" required defaultValue="" className={CAMPO}>
          <option value="" disabled>
            Selecione
          </option>
          <option>Pastor(a)</option>
          <option>Padre</option>
          <option>Dirigente espírita</option>
          <option>Líder ou representante</option>
        </select>
      </div>
      <div>
        <label className={ROTULO}>Igreja que você representa</label>
        <select name="igreja_id" defaultValue="" className={CAMPO}>
          <option value="">Minha igreja ainda não está na lista</option>
          {igrejas.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nome} — {i.cidade}/{i.uf}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={ROTULO}>Nome da igreja (se não estiver na lista)</label>
        <input type="text" name="igreja_nome" className={CAMPO} />
      </div>
      <LocalCampos />
      <div>
        <label className={ROTULO}>Resumo: sua caminhada, formação e ministério</label>
        <textarea name="resumo" required rows={6} className={CAMPO} />
      </div>
    </>
  );
}
