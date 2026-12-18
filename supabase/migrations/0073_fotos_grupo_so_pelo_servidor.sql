-- Fecha a brecha das fotos de grupo de oração.
--
-- Antes: qualquer visitante, sem login, podia enviar arquivos de qualquer tipo e
-- tamanho para o bucket grupo-oracao-fotos, e a lista de todos os arquivos era
-- pública (inclusive fotos de grupos privados).
-- Agora: só o servidor do site (chave de serviço, que ignora estas regras) grava
-- no bucket, depois de conferir o arquivo. As fotos continuam abrindo pelo
-- endereço direto (o bucket segue público); só a listagem e o envio anônimo saem.

drop policy if exists anon_upload_grupo_oracao_fotos on storage.objects;
drop policy if exists public_read_grupo_oracao_fotos on storage.objects;

-- Trava extra no próprio bucket: só JPEG, até 1 MB (valores do envio pelo site).
update storage.buckets
set file_size_limit = 1048576,
    allowed_mime_types = array['image/jpeg']
where id = 'grupo-oracao-fotos';

-- Visitante sem login nunca escreve em tabela nenhuma (o site grava pelo servidor
-- ou, no admin, com o login de admin). Hoje o banco só bloqueia isso pelas regras
-- de linha (RLS); tirar a permissão de escrita é uma segunda trava.
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
alter default privileges in schema public revoke insert, update, delete, truncate, references, trigger on tables from anon;
