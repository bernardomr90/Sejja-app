# Configuração do banco e do login (Supabase)

Passo a passo para colocar o app da SEJJA em uso real. Leva cerca de 40 minutos.
Nada aqui exige programar; são cliques e copiar e colar.

## 1. Criar o projeto no Supabase

1. Acesse supabase.com e entre com a conta do GitHub.
2. **New project**. Nome: `sejja-app`. Região: **South America (São Paulo)**. Plano: Free.
   Anote a senha do banco num lugar seguro (o app não usa essa senha).
3. Quando o projeto terminar de criar, abra **Project Settings > API** e copie:
   - **Project URL** (ex.: `https://abcdxyz.supabase.co`)
   - **anon public** (chave pública; pode ser compartilhada)

   Nunca compartilhe nem cole em lugar nenhum a chave **service_role**: ela ignora todas as
   permissões do banco.

## 2. Criar as tabelas

1. Abra o arquivo `supabase/schema.sql` deste repositório.
2. No final dele, em **CARGA INICIAL**, troque os e-mails de exemplo pelos e-mails reais dos
   professores (Luiza Duarte e Bernardo Ribeiro como `admin`; Matheus Nascimento, Ana Tanganelli
   e Fernando Portella como `professor`).
3. No Supabase, vá em **SQL Editor > New query**, cole o arquivo inteiro e clique em **Run**.
   Deve terminar com "Success. No rows returned".

O arquivo pode ser rodado de novo sem perder dados (por exemplo, depois de uma atualização).

## 3. Login por código de 6 dígitos

Em **Authentication**:

1. **Sign In / Providers > Email**: deixe **Enable Email provider** ligado e **Confirm email**
   ligado. Confira que **Email OTP Length** está em 6 e **Email OTP Expiration** em 3600.
2. **URL Configuration > Site URL**: o endereço do app na Vercel (ex.: `https://sejja-app.vercel.app`).
3. **Email Templates**: o app pede o código, não o link. Edite os modelos **Magic Link** e
   **Confirm signup** e troque o conteúdo por:

   Assunto: `Seu código de acesso à SEJJA`

   ```html
   <p>Olá.</p>
   <p>Seu código de acesso ao app da SEJJA é:</p>
   <p style="font-size:28px;font-weight:600;letter-spacing:6px">{{ .Token }}</p>
   <p>O código vale por 1 hora. Se você não pediu, ignore este e-mail.</p>
   <p>SEJJA · Rua Frei Leandro, 21 · Lagoa</p>
   ```

Quem não está na lista de acesso recebe a mensagem "Este e-mail não está cadastrado na
SEJJA. Fale com a recepção." e nenhuma conta é criada.

## 4. Envio de e-mails (necessário antes de abrir para os alunos)

O envio padrão do Supabase é só para testes: manda pouquíssimos e-mails por hora. Para uso
real, use o **Resend** (grátis até 3.000 e-mails por mês):

1. Crie a conta em resend.com e adicione o domínio da SEJJA em **Domains**.
2. O Resend mostra alguns registros DNS (TXT e MX). Cadastre-os onde o domínio é gerenciado
   (Registro.br, Cloudflare etc.) e aguarde a verificação.
3. Em **API Keys**, crie uma chave com permissão só de envio.
4. No Supabase, **Authentication > Emails > SMTP Settings**, ligue **Enable custom SMTP**:
   - Sender email: `app@<domínio da SEJJA>` · Sender name: `SEJJA`
   - Host: `smtp.resend.com` · Port: `465`
   - Username: `resend` · Password: a chave criada no Resend
5. Em **Authentication > Rate Limits**, aumente o limite de e-mails por hora (ex.: 100).

## 5. Antes de ligar: guardar o que foi gravado no protótipo

O protótipo guarda tudo só no celular de quem gravou. Para levar esse conteúdo ao banco:

1. No celular onde as aulas foram gravadas, abra o app (no mesmo lugar onde gravou: no
   Safari ou no app instalado na tela de início), entre como professor e vá em **Conta**.
2. Em **Conteúdo gravado**, toque em **Exportar arquivo** e salve o arquivo em Arquivos ou
   mande para você mesmo pelo WhatsApp ou e-mail.

O arquivo leva as aulas do Diário, as aulas do programa, os bônus, os Fundamentos e os links
dos vídeos. Anotações, favoritos e dúvidas de teste não vão.

## 6. Ligar o app ao banco (Vercel)

1. Na Vercel, abra o projeto do app > **Settings > Environment Variables** e crie:
   - `NEXT_PUBLIC_SUPABASE_URL` = a Project URL do passo 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = a chave anon public do passo 1
2. Em **Deployments**, no último deploy, clique em **Redeploy**.

Sem essas variáveis o app roda como protótipo para demonstração (dados só no aparelho).

## 7. Primeiro acesso e lista de alunos

1. Abra o app no celular, entre com o seu e-mail de admin e digite o código recebido.
   Na aba **Professor > Aulas**, em **Importar do protótipo**, toque em **Deste aparelho**
   (se for o mesmo celular em que gravou) ou em **Escolher arquivo** (o arquivo do passo 5).
   O que já existe no banco não muda, e importar de novo não duplica nada.
2. Na aba **Professor > Acessos**, cole os e-mails dos alunos da turma do piloto, um por
   linha (pode ser `Nome, email`), escolha **Aluno** e toque em **Incluir**.
3. A lista mostra quem já entrou e o último acesso. Remover um e-mail corta o acesso na hora.

## Problemas comuns

- **O código não chega:** confira a caixa de spam e o SMTP do passo 4. Em
  **Authentication > Logs** aparece o motivo do erro.
- **"Muitas tentativas":** o Supabase limita pedidos de código por e-mail; aguarde um minuto.
- **"Acesso não ativo":** o e-mail saiu da lista ou foi digitado diferente do cadastrado.
- **Professor não vê a aba Professor:** confira o perfil dele em Acessos.
