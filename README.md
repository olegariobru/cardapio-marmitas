# Cardápio de marmitas fit

Next.js 16, TypeScript, Tailwind CSS 4, componentes no padrão shadcn/ui, Supabase e Mercado Pago (Checkout Pro).

## Rodar
    npm install
    cp .env.example .env.local
    npm run dev

Sem chaves, o site abre em modo de demonstração (dados fictícios; painel e pagamento desligados).

## Supabase
1. Crie o projeto e rode `supabase/schema.sql` no SQL Editor.
2. Em Authentication, crie seu usuário e desative o cadastro público.
3. Rode o `insert into public.admins` que está no fim do SQL, com seu e-mail.
4. Preencha as três variáveis do Supabase no `.env.local`.

## Mercado Pago
1. Preencha `MP_ACCESS_TOKEN` (comece com credenciais de teste).
2. Publique o site em HTTPS e ajuste `NEXT_PUBLIC_SITE_URL`.
3. Em Suas integrações > Webhooks, cadastre `https://SEU-DOMINIO/api/webhooks/mercadopago`, evento Pagamentos, e copie a assinatura secreta para `MP_WEBHOOK_SECRET`.

## Verificar
    npm test && npm run typecheck && npm run build

## Antes de ir para produção
- Limite de requisições no checkout (hoje não há).
- Taxa e área de entrega, pedido mínimo e dia de entrega.
- Política de privacidade (o pedido guarda nome, telefone e endereço).
