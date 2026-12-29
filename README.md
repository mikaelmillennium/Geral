# Avanço 2027: leitura bíblica

Aplicativo de leitura da Igreja de Nova Vida da Tijuca. Segue o plano "Avanço 2027" (365 dias, ordem cronológica), com NAA e NVT.

- `site/`: o aplicativo pronto para publicar. São arquivos simples, sem instalação.
- `wix/`: os dois arquivos que vão no site do Wix e buscam o texto no API.Bible.
- `ferramentas/`: o que gera os dados (plano, mapas, imagens e explicações).
- `testes/`: verificação automática.

## Ligar a NAA e a NVT

1. Crie uma conta gratuita em https://api.bible/sign-up. Cadastre o aplicativo como não comercial e escolha as versões **Nova Almeida Atualizada** e **Nova Versão Transformadora**.
2. No painel do Wix, abra o **Secrets Manager** e crie um segredo chamado `API_BIBLE` com a chave. Não coloque a chave em nenhum arquivo.
3. No CMS do Wix, crie uma coleção com o ID `BibliaCache`, com permissão só para administradores, e os campos `dados` (texto) e `em` (número).
4. No editor do novavida.org.br, ligue o modo de desenvolvedor. Em **Backend**, crie `biblia.js` e `http-functions.js` com o conteúdo da pasta `wix/`. Se já existir um `http-functions.js`, acrescente o código sem apagar o que está lá.
5. Publique o site e abra `https://www.novavida.org.br/_functions/biblia/NVT/GEN.1`. Deve aparecer o texto de Gênesis 1.

O plano gratuito permite 5.000 consultas por mês. Com a coleção `BibliaCache`, cada capítulo é buscado de novo só depois de 25 dias, então as duas versões juntas somam no máximo 2.378 consultas a cada 25 dias. Sem ela, cada leitura gasta uma consulta.

Se o API.Bible não responder, o app avisa e mostra a Bíblia Livre.

## Testar

    node --test testes/biblia.test.mjs
    node testes/telas.cjs fluxo
    node testes/telas.cjs dias

O segundo e o terceiro precisam do Playwright.

## Créditos

- Texto de reserva: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, 2018, CC BY 3.0 BR.
- Lugares: OpenBible.info, CC BY 4.0. Contornos: Natural Earth, domínio público.
- Imagens: Wikimedia Commons. Autor e licença de cada uma aparecem no app, em Plano > Créditos.
- Fonte: Montserrat, licença OFL.
