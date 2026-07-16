# Site de casamento Anna Julia & Lucas Lima

## Gerar imagens dos presentes

O carrossel de presentes usa as imagens declaradas em `src/data/gifts.ts`.

Para gerar as imagens automaticamente com a API da OpenAI:

```bash
$env:OPENAI_API_KEY="SUA_CHAVE_AQUI"
npm run generate:gifts-images
```

As imagens são salvas em:

```text
public/gifts/{id}.png
```

Por padrão, o script pula imagens que já existem. Para regenerar tudo:

```bash
npm run generate:gifts-images -- --overwrite
```

Para regenerar apenas um presente:

```bash
npm run generate:gifts-images -- --id rolo-macarrao-emergencias --overwrite
```

Se `OPENAI_API_KEY` não estiver configurada, o script gera placeholders PNG locais com fundo claro, ícone simples e o nome do presente. Isso mantém o site funcionando enquanto as imagens finais não são geradas.

Também é possível forçar placeholders:

```bash
npm run generate:gifts-images -- --fallback-only --overwrite
```

## Editar presentes

Adicione, remova ou altere presentes em:

```text
src/data/gifts.ts
```

Cada item tem:

- `id`: usado no nome do arquivo da imagem.
- `title`: nome exibido no carrossel.
- `description`: texto curto do presente.
- `price`: valor numérico, renderizado em real no frontend.
- `category`: filtro do carrossel.
- `image`: caminho público da imagem.
- `imagePrompt`: prompt usado pelo gerador.
- `active`: impede a criação de novos pagamentos quando estiver como `false`.

## Pagamentos com Mercado Pago Checkout Bricks

A loja usa o Checkout Transparente com o Payment Brick do Mercado Pago. Pix e cartão são exibidos
dentro do modal do site. O navegador envia somente o `giftId` e os dados tokenizados pelo Brick;
nome, descrição e preço são lidos novamente no servidor a partir de `src/data/gifts.ts`.

Fluxo implementado:

1. o convidado escolhe uma cota e confirma no modal;
2. `POST /api/mercado-pago/create-payment-intent` valida o catálogo e cria a tentativa no Supabase;
3. o Payment Brick coleta Pix ou cartão de forma segura no navegador;
4. `POST /api/mercado-pago/process-payment` confere novamente a cota, valor e referência antes de criar o pagamento;
5. para Pix, o QR Code e o código copia-e-cola são exibidos no próprio modal;
6. `POST /api/mercado-pago/webhook` valida `x-signature` e consulta o pagamento autenticado;
7. valor, moeda, metadata e referência são comparados com o catálogo e o registro do Supabase;
8. o status e os dados mínimos do pagamento são atualizados de forma idempotente.

O webhook é a fonte de verdade para o status final do pagamento.

### Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha localmente:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
MERCADO_PAGO_ACCESS_TOKEN=
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=
MERCADO_PAGO_WEBHOOK_SECRET=
MERCADO_PAGO_ENVIRONMENT=test
NEXT_PUBLIC_SITE_URL=https://URL-PUBLICA-HTTPS.com
```

- `SUPABASE_URL`: Project URL do projeto Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: chave administrativa usada somente pelo servidor.
- `MERCADO_PAGO_ACCESS_TOKEN`: token privado da aplicação.
- `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`: chave pública usada exclusivamente para inicializar o Payment Brick.
- `MERCADO_PAGO_WEBHOOK_SECRET`: assinatura secreta da configuração de Webhooks.
- `NEXT_PUBLIC_SITE_URL`: domínio público HTTPS, sem barra no final.
- `MERCADO_PAGO_ENVIRONMENT=test`: identifica o ambiente de homologação; use `production` em produção.

Nunca prefixe tokens ou segredos com `NEXT_PUBLIC_`. O `.env.local` é ignorado pelo Git.

O exemplo mantém `http://localhost:3000` apenas como referência de desenvolvimento. O Mercado Pago
não aceita localhost em `notification_url`, e a API do projeto recusa a criação de um
pagamento enquanto uma URL pública HTTPS não estiver configurada. Para testes locais, use um túnel
HTTPS temporário somente se você decidir configurá-lo; nenhum túnel é iniciado automaticamente.

### Obter credenciais e configurar o Webhook

1. Acesse o [Mercado Pago Developers](https://www.mercadopago.com.br/developers/).
2. Abra **Suas integrações** e selecione ou crie uma aplicação de Checkout Bricks.
3. Em **Credenciais**, copie a Public Key e o Access Token de teste para o ambiente local.
4. Abra **Webhooks > Configurar notificações**.
5. Cadastre `https://SEU-DOMINIO.com/api/mercado-pago/webhook` na aba de testes.
6. Ative notificações de pagamentos e salve.
7. Revele a assinatura secreta e preencha `MERCADO_PAGO_WEBHOOK_SECRET`.
8. Use o simulador de Webhooks do painel para verificar a URL e a assinatura.
9. Repita a configuração na aba de produção quando o domínio definitivo estiver ativo.

URL esperada em produção:

```text
https://DOMINIO-REAL.com/api/mercado-pago/webhook
```

### Roteiro de teste em sandbox

1. Crie a aplicação e obtenha credenciais de teste.
2. Configure um domínio/túnel HTTPS em `NEXT_PUBLIC_SITE_URL`.
3. Use `MERCADO_PAGO_ENVIRONMENT=test` e o Access Token de teste.
4. Use uma conta compradora de teste diferente da conta vendedora.
5. Inicie o checkout por um presente e confirme o redirecionamento ao sandbox.
6. Teste pagamentos aprovado, rejeitado e pendente, incluindo Pix quando disponível.
7. Confirme o retorno correto às três páginas do site.
8. Simule o webhook e reenvie a mesma notificação para validar idempotência.
9. Confirme no painel que o valor cobrado corresponde ao catálogo.
10. Repita o fluxo em desktop e celular.

Os testes automatizados nunca chamam a API real:

```bash
npm test
```

## Configuração do Supabase

O Supabase é acessado exclusivamente pelas rotas server-side. O navegador não recebe chave pública,
não consulta a tabela diretamente e não usa Supabase Auth. A tabela tem RLS habilitado, nenhuma policy
pública e privilégios explícitos apenas para a função administrativa do servidor.

### Criar o projeto e obter os dois valores necessários

1. Crie uma conta ou acesse o [Supabase](https://supabase.com/dashboard).
2. Crie um projeto, escolha um nome e uma região próxima aos usuários.
3. Defina uma senha forte para o banco e guarde-a em um gerenciador de senhas. A aplicação não precisa
   dessa senha nem de uma connection string.
4. Aguarde o provisionamento e abra **Settings > API** para localizar a **Project URL**.
5. Abra **Settings > API Keys**. Para projetos novos, crie ou copie uma **Secret key** `sb_secret_...`.
   Na aba de chaves legadas, a equivalente é a chave `service_role`.
6. Coloque a Project URL em `SUPABASE_URL` e a Secret key/service_role em
   `SUPABASE_SERVICE_ROLE_KEY` diretamente no `.env.local` e no painel da Vercel.

`SUPABASE_SERVICE_ROLE_KEY` é altamente secreta, ignora RLS e nunca deve ser enviada em mensagens
públicas, armazenada no frontend ou versionada. Não são necessários anon key, senha da conta,
personal access token ou senha do banco para a aplicação.

### Executar a migration

1. No projeto Supabase, abra **SQL Editor > New query**.
2. Copie integralmente `supabase/migrations/20260713_create_wedding_gift_payments.sql`.
3. Execute a consulta uma vez.
4. Abra **Table Editor > wedding_gift_payments** e confirme a criação da tabela.
5. Em **Authentication/Database > Policies**, confirme que RLS está habilitado e que não existe policy
   para `anon` ou `authenticated`.

Essa etapa é manual e obrigatória antes do primeiro pagamento: o projeto não executa migrations
automaticamente durante o build ou o deploy.

A migration cria a tabela, valida os status aceitos, adiciona índices únicos para
`external_reference` e `payment_id`, atualiza `updated_at` por trigger, habilita RLS e revoga o acesso
de `anon` e `authenticated`.

### Consultar pagamentos privadamente

Use apenas o **Table Editor** do Supabase. Abra `wedding_gift_payments`, filtre por `status`, ordene por
`created_at` e consulte `external_reference`, `gift_name` e valores. Não existe rota pública de listagem,
e nomes/e-mails de convidados nunca são devolvidos pela API pública.

`GET /api/mercado-pago/payment-status?reference=...` aceita somente uma referência longa e
imprevisível e devolve apenas `approved`, `pending`, `rejected` ou `not_found`.

## Publicação manual no GitHub

O repositório já está na branch `main` e possui o remoto `origin` configurado. Revise as alterações e,
quando decidir publicar, execute manualmente:

```bash
git status
git add .
git commit -m "feat: integra pagamentos ao Supabase"
git push -u origin main
```

Nunca execute `git add` antes de confirmar que `.env.local` continua ignorado e que nenhum segredo
aparece em `git status`.

## Deploy na Vercel

1. Publique o repositório no GitHub.
2. Acesse a Vercel e escolha **Add New > Project**.
3. Importe `lucaaslimadev/Site_Casamento` e confirme o framework Next.js.
4. Cadastre as variáveis abaixo em **Settings > Environment Variables**.
5. Faça o primeiro deploy e copie a URL pública HTTPS.
6. Atualize `NEXT_PUBLIC_SITE_URL` com a URL estável ou domínio definitivo e faça um redeploy.
7. Cadastre o webhook correspondente no Mercado Pago e faça novo redeploy depois de adicionar o secret.

Variáveis obrigatórias na Vercel:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
MERCADO_PAGO_ACCESS_TOKEN
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY
MERCADO_PAGO_WEBHOOK_SECRET
MERCADO_PAGO_ENVIRONMENT
NEXT_PUBLIC_SITE_URL
```

Para **Preview**, use credenciais Mercado Pago de teste, `MERCADO_PAGO_ENVIRONMENT=test`, Supabase de
teste ou um projeto controlado e uma URL estável de homologação. Para **Production**, use credenciais
de produção, `MERCADO_PAGO_ENVIRONMENT=production` e o domínio real. Nunca misture credenciais de
teste e produção.

Quando `NEXT_PUBLIC_SITE_URL` não estiver definida, o servidor tenta
`VERCEL_PROJECT_PRODUCTION_URL`, depois `VERCEL_URL` e, somente em desenvolvimento, localhost. Para o
Mercado Pago, prefira sempre uma URL estável configurada explicitamente; previews efêmeros não devem
ser usados como webhook definitivo.

### Webhooks após o deploy

Cadastre no Mercado Pago Developers:

```text
Teste:     https://DOMINIO-DE-HOMOLOGACAO/api/mercado-pago/webhook
Produção:  https://DOMINIO-REAL/api/mercado-pago/webhook
```

Depois de salvar cada URL, copie a assinatura secreta correspondente para o ambiente correto da
Vercel, faça redeploy, use o simulador de Webhooks e teste um pagamento de sandbox. O secret de teste
não deve ser reutilizado em produção.

### Checklist para produção

- domínio definitivo e HTTPS ativos;
- migration do Supabase executada e tabela `wedding_gift_payments` confirmada;
- RLS habilitado sem policies públicas e chave administrativa disponível somente no servidor;
- `NEXT_PUBLIC_SITE_URL` apontando para o domínio real;
- credenciais e secret de produção configurados no provedor de hospedagem;
- webhook de produção cadastrado e testado;
- Pix e recebimento via cartão habilitados na conta;
- dados da conta, taxas, limites e condições de parcelamento conferidos;
- páginas de retorno funcionando;
- logs revisados sem dados pessoais ou segredos;
- build, lint e testes aprovados;
- nenhuma credencial presente no GitHub;
- compra real de baixo valor validada antes da divulgação.

O número de parcelas, juros e meios disponíveis são definidos pela conta e pelo Mercado Pago. A
integração permite até 12 parcelas, mas não promete parcelamento sem juros. O Pix só aparecerá quando
estiver habilitado e disponível para a conta.

Para trocar manualmente uma imagem, substitua o arquivo correspondente em `public/gifts/{id}.png` ou altere o campo `image` no presente.
