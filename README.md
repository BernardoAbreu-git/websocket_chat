# Chat com WebSocket

Chat em tempo real feito com Node.js e a biblioteca `ws`. O foco do projeto é o back-end. O cliente é uma página HTML simples, que serve para testar o servidor e ver as mensagens chegando.

## O que dá para fazer

- Criar uma conta e fazer login
- Criar salas e entrar nelas
- Ver quem está na sala
- Mandar mensagem para todos da sala
- Mandar mensagem privada para um usuário

## Como funciona

O navegador abre uma conexão WebSocket com o servidor e ela fica aberta. Com isso, o servidor consegue enviar uma mensagem na hora em que ela chega, sem o navegador precisar ficar perguntando.

Tudo é trocado em JSON, e o campo `type` diz o que o cliente quer fazer:

| `type` | O que faz | Outros campos |
| --- | --- | --- |
| `register` | Cria um usuário | `username`, `password` |
| `login` | Faz login | `username`, `password` |
| `createRoom` | Cria uma sala | `room` |
| `joinRoom` | Entra em uma sala | `room` |
| `message` | Envia uma mensagem | `text`, `to` (lista de usuários, vazia se for para a sala toda) |


## Como rodar

É preciso ter o Node.js instalado.

```bash
git clone https://github.com/BernardoAbreu-git/websocket_chat.git
cd websocket_chat/chat_websocket/server/src
npm install
node index.js
```

O servidor sobe na porta 8080. Depois, abra o arquivo `chat_websocket/client/index.html` no navegador.

Para ver a conversa acontecendo, abra a página em duas abas e entre com um usuário diferente em cada uma. Já existe um usuário de teste, `admin`, com a senha `123`. O outro pode ser criado na própria página.

## Limitações

É um projeto de estudo. Usuários e salas ficam só na memória, então tudo é apagado quando o servidor é reiniciado. As senhas também não são criptografadas, por isso não use uma senha de verdade.

## Estrutura

```
chat_websocket/
  client/index.html      página para testar o chat
  server/src/index.js    servidor WebSocket
```
