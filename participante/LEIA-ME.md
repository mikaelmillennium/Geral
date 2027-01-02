# App dos participantes do Retiro 2027

Página: `novavida.org.br/retiro-2027-participante`. A pessoa entra com o CPF e a planilha responde a situação e quanto falta pagar (coluna "Falta pagar", menos o que a cantina pagou):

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
6. **Wix, editor com modo de desenvolvedor.** Em Backend, crie `participante.js` e `participante-dados.js` e atualize `http-functions.js`, com os arquivos da pasta `wix/`. Em Public > custom-elements, crie `retiro-participante.js` com `wix/public/retiro-participante.js`.
7. Crie a página com o endereço `retiro-2027-participante`, adicione um elemento personalizado que use `retiro-participante.js` com a tag `retiro-participante` e esconda a página dos buscadores. Publique.
8. Teste com um CPF confirmado e um pendente.
9. Só depois que a página abrir, substitua `retiro-2027.js` pela versão atual de `wix/public/retiro-2027.js`: ela traz o botão **Acesso do participante** para a página pública. Publique.

Não mexa em `Backend/retiro.js`: ele é da página pública e dos comprovantes.

## Mudar o conteúdo

Edite `dados.json` (fora do git; o modelo é `dados-exemplo.json`), rode `python3 participante/empacotar.py` e cole de novo `wix/participante-dados.js`. Com `"pedirNascimento": true` a entrada pede também a data de nascimento; nesse caso cole também `retiro-participante.js`.

Enquanto a divisão dos ônibus não sai, `"onibus"` fica `[]` e o app e o PDF mostram "a definir". Quando sair, liste cada ônibus e o embarque: `[{ "n": 1, "embarque": "tijuca" }]`, com os locais de `"embarques"`. O número de cada pessoa vem da aba Ônibus da planilha.

`"chegadaSitio"` é o horário previsto de chegada ao sítio. Vazio, a página inicial mostra "A definir".

`"grupoLink"` é o convite do grupo do WhatsApp. Vazio, o botão "Entrar no grupo" abre uma conversa com o primeiro responsável.

## Testar

    python3 participante/empacotar.py
    node --test testes/participante.test.mjs
    node testes/participante.cjs

`teste/index.html` é a página do site de teste, com pessoas inventadas. Ao atualizar, troque `@CONTATOS@` pela lista de contatos e `@GRUPO@` pelo convite do grupo (não grave os telefones nem o convite aqui, o repositório é público), `@BASE@` pelo endereço do commit no jsDelivr e `@INTEGRIDADE@` pelo sha384 de `wix/public/retiro-participante.js`.
