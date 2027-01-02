# Avanço 2027: leitura bíblica

Aplicativo de leitura da Igreja de Nova Vida da Tijuca. Segue o plano "Avanço 2027" (365 dias, ordem cronológica), com NAA e NVT.

- `site/`: o aplicativo. São arquivos simples, sem instalação.
- `wix/`: os arquivos que vão no site do Wix. Dois buscam o texto no API.Bible e `public/avanco-app.js` é o app inteiro, para a página `/avanco-app`.
- `ferramentas/`: o que gera os dados (plano, mapas, imagens e explicações).
- `testes/`: verificação automática.

## Ligar a NAA e a NVT

1. Crie uma conta gratuita em https://api.bible/sign-up. Cadastre o aplicativo como não comercial e escolha as versões **Nova Almeida Atualizada** e **Nova Versão Transformadora**.
2. No painel do Wix, abra o **Secrets Manager** e crie um segredo chamado `API_BIBLE` com a chave. Não coloque a chave em nenhum arquivo.
3. No CMS do Wix, crie uma coleção com o ID `BibliaCache`, com permissão só para administradores, e os campos `dados` (texto) e `em` (número).
4. No editor do novavida.org.br, ligue o modo de desenvolvedor. Em **Backend**, crie `biblia.js` e `http-functions.js` com o conteúdo da pasta `wix/`. Se já existir um `http-functions.js`, acrescente o código sem apagar o que está lá.
5. Publique o site e abra `https://www.novavida.org.br/_functions/biblia/NVT/GEN.1`. Deve aparecer o texto de Gênesis 1.

O plano gratuito permite 5.000 consultas por mês. Com a coleção `BibliaCache`, cada capítulo é buscado de novo só depois de 25 dias, então as duas versões juntas somam no máximo 2.378 consultas a cada 25 dias. Sem ela, cada leitura gasta uma consulta.

## Criar a página novavida.org.br/avanco-app

Usa o plano Premium que o site já tem, sem site novo nem subdomínio.

1. Rode `python3 ferramentas/empacotar.py` sempre que mudar algo em `site/`. As imagens só entram depois de enviadas ao Wix e listadas em `wix/imagens-wix.json` (nome do arquivo e endereço).
2. No editor, com o modo de desenvolvedor ligado, crie `public/custom-elements/avanco-app.js` com o conteúdo de `wix/public/avanco-app.js`.
3. Crie uma página com o endereço `avanco-app`. Em Adicionar > Incorporar código > Elemento personalizado, escolha esse arquivo e a tag `avanco-app`.
4. Publique. O app cobre a tela inteira só nessa página.

Se o API.Bible não responder, o app avisa. A versão de `site/` mostra a Bíblia Livre nesse caso; a da página do Wix pede para tentar de novo.

## Página do retiro (novavida.org.br/retiro2027)

Substitui o site que ficava na Netlify. O desenho fica em `retiro/`; textos, preços e fotos ficam no CMS do Wix.

### Atualizar o conteúdo

No painel do Wix, abra **CMS**. A mudança aparece na página em cerca de 1 minuto, sem publicar o site.

| Coleção | O que muda |
|---|---|
| Retiro 1 - Textos, datas e Pix | textos, datas, capa, chave Pix, link da inscrição, abrir ou fechar inscrições |
| Retiro 2 - Lotes e preços | ligue **Esgotado?** quando um lote acabar; o próximo da ordem vira o lote aberto |
| Retiro 3 - Fotos do sítio | fotos, legendas e ordem |
| Retiro 4 - Incluso na inscrição | itens e ícones |
| Retiro 5 - Comprovantes recebidos | cópia do que chega; o Google Drive continua recebendo como antes. Para ver o arquivo, abra o item e use a seta de **baixar**; o botão Abrir dá erro porque o arquivo é privado |

### Instalar (feito em 29/12/2026; aqui para referência)

1. No editor do Wix, com o modo de desenvolvedor ligado, crie `Backend/retiro.js` com o conteúdo de `wix/retiro.js`.
2. No fim do `Backend/http-functions.js` que já existe, acrescente o bloco "Página do retiro" do fim de `wix/http-functions.js`. Não apague o resto.
3. Crie `public/custom-elements/retiro-2027.js` com o conteúdo de `wix/public/retiro-2027.js`.
4. Crie uma página com o endereço `retiro2027`. Em Adicionar > Incorporar código > Elemento personalizado, escolha esse arquivo e a tag `retiro-2027`.
5. Publique. Só então troque os redirecionamentos de `/retiro2027` e `/retiro`, que apontam para a Netlify e têm prioridade sobre a página.

Para mudar o desenho, edite `retiro/`, rode `python3 ferramentas/empacotar-retiro.py` e cole de novo o arquivo do passo 3.

## Testar

    node --test testes/biblia.test.mjs
    node testes/telas.cjs fluxo
    node testes/telas.cjs dias
    node testes/wix.cjs
    node testes/retiro.cjs

Todos menos o primeiro precisam do Playwright.

## Créditos

- Texto de reserva: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, 2018, CC BY 3.0 BR.
- Lugares: OpenBible.info, CC BY 4.0. Contornos: Natural Earth, domínio público.
- Imagens: Wikimedia Commons. Autor e licença de cada uma aparecem no app, em Plano > Créditos.
- Fonte: Montserrat, licença OFL.

## Retiro 2027

O app dos participantes do retiro fica em `participante/`. Veja `participante/LEIA-ME.md`. O `wix/http-functions.js` atende os dois apps: só cole a versão atual junto com `participante.js` e `participante-dados.js`.
