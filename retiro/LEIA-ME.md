# App dos participantes do Retiro 2027

Página: `novavida.org.br/retiro-2027-participante`. A pessoa entra com o CPF e a planilha responde a situação:

- **Confirmada**: a GERAL mostra PAGO ou PARCIAL, ou há valor em "Recebido" ou "Cantina paga". Vê o app.
- **Pendente**: está na GERAL sem nenhum valor. Vê só a situação, o risco de cancelamento e como pagar.
- **Cancelada**: saiu da GERAL e está como "Cancelado" na planilha do WhatsApp.

O CPF vem da planilha de respostas do formulário. Mudou a planilha, muda o app na próxima entrada.

## Instalar

1. **Planilhas.** Em script.google.com, com a conta que abre as três planilhas, crie um projeto e cole `planilha-pronta.gs` (ou `planilha.gs` com os IDs preenchidos).
2. Rode a função `preparar`, autorize e copie o segredo que aparece no registro de execução. Rode `conferir` para ver quem está sem CPF válido.
3. Em **Implantar > Nova implantação > App da Web**, escolha executar como **Eu** e acesso de **Qualquer pessoa**. Copie o endereço terminado em `/exec`. Sem o segredo, esse endereço não devolve nada.
4. **Wix, Secrets Manager.** Crie `RETIRO_URL` (o endereço) e `RETIRO_SEGREDO` (o segredo).
5. **Wix, CMS.** Crie a coleção `RetiroTentativas`, só para administradores, com os campos `n` e `ate` (números).
6. **Wix, editor com modo de desenvolvedor.** Em Backend, crie `retiro.js` e `retiro-dados.js` e atualize `http-functions.js`, com os arquivos da pasta `wix/`. Em Public > custom-elements, crie `retiro-2027.js` com `wix/public/retiro-2027.js`.
7. Crie a página com o endereço `retiro-2027-participante`, adicione um elemento personalizado que use `retiro-2027.js` com a tag `retiro-participante` e esconda a página dos buscadores. Publique.
8. Teste com um CPF confirmado e um pendente.

## Mudar o conteúdo

Edite `dados.json` (fora do git; o modelo é `dados-exemplo.json`), rode `python3 retiro/empacotar.py` e cole de novo `wix/retiro-dados.js`. Com `"rascunho": false` somem o aviso do app e a marca dos PDFs. Com `"pedirNascimento": true` a entrada pede também a data de nascimento; nesse caso cole também `retiro-2027.js`.

## Testar

    python3 retiro/empacotar.py
    node --test testes/retiro.test.mjs
    node testes/retiro.cjs
