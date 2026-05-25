const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

console.log("Servidor rodando na porta 8080");

const usuarios = [
  { username: "admin", password: "123" }
];

const salas = {};

const clientes = [];

wss.on('connection', (ws) => {

  console.log("Novo cliente conectado");

  ws.on('message', (message) => {

    const data = JSON.parse(message);

    // LOGIN
    if (data.type === 'login') {

      const usuario = usuarios.find(
        u =>
          u.username === data.username &&
          u.password === data.password
      );

      if (usuario) {

        ws.username = data.username;

        if (!clientes.includes(ws)) {
          clientes.push(ws);
        }

        ws.send(JSON.stringify({
          type: 'login',
          success: true,
          message: 'Login realizado com sucesso'
        }));

      } else {

        ws.send(JSON.stringify({
          type: 'login',
          success: false,
          message: 'Usuário ou senha inválidos'
        }));
      }
    }

    // CADASTRO
    if (data.type === 'register') {

      const existe = usuarios.find(
        u => u.username === data.username
      );

      if (existe) {

        ws.send(JSON.stringify({
          type: 'register',
          success: false,
          message: 'Usuário já existe'
        }));

      } else {

        usuarios.push({
          username: data.username,
          password: data.password
        });

        ws.send(JSON.stringify({
          type: 'register',
          success: true,
          message: 'Usuário cadastrado'
        }));
      }
    }

    // CRIAR SALA
    if (data.type === 'createRoom') {

      if (!salas[data.room]) {
        salas[data.room] = [];
      }

      ws.send(JSON.stringify({
        type: 'roomCreated',
        success: true,
        message: `Sala "${data.room}" criada`
      }));
    }

    // ENTRAR NA SALA
    if (data.type === 'joinRoom') {

      // remove da antiga
      if (ws.room && salas[ws.room]) {

        salas[ws.room] =
          salas[ws.room].filter(
            user => user !== ws.username
          );

        broadcastRoomUsers(ws.room);
      }

      // nova sala
      ws.room = data.room;

      if (!salas[data.room]) {
        salas[data.room] = [];
      }

      if (!salas[data.room].includes(ws.username)) {
        salas[data.room].push(ws.username);
      }

      broadcastRoomUsers(data.room);

      ws.send(JSON.stringify({
        type: 'joinRoom',
        success: true,
        message: `Você entrou na sala "${data.room}"`
      }));
    }

    // MENSAGENS
    if (data.type === 'message') {

      // PRIVADA
      if (data.to && data.to.length > 0) {

        clientes.forEach(cliente => {

          if (
            data.to.includes(cliente.username) ||
            cliente.username === ws.username
          ) {

            if (cliente.readyState === WebSocket.OPEN) {

              cliente.send(JSON.stringify({
                type: 'message',
                from: ws.username,
                private: true,
                text: data.text
              }));
            }
          }
        });

        ws.send(JSON.stringify({
          type: 'toast',
          success: true,
          message: 'Mensagem privada enviada'
        }));

      } else {

        // PUBLICA
        clientes.forEach(cliente => {

          if (
            cliente.room === ws.room &&
            cliente.readyState === WebSocket.OPEN
          ) {

            cliente.send(JSON.stringify({
              type: 'message',
              from: ws.username,
              private: false,
              text: data.text
            }));
          }
        });

        ws.send(JSON.stringify({
          type: 'toast',
          success: true,
          message: 'Mensagem enviada'
        }));
      }
    }
  });

  // DESCONECTAR
  ws.on('close', () => {

    console.log("Cliente desconectado");

    const index = clientes.indexOf(ws);

    if (index !== -1) {
      clientes.splice(index, 1);
    }

    if (ws.room && salas[ws.room]) {

      salas[ws.room] =
        salas[ws.room].filter(
          user => user !== ws.username
        );

      broadcastRoomUsers(ws.room);
    }
  });
});

// usuários online
function broadcastRoomUsers(room) {

  clientes.forEach(cliente => {

    if (
      cliente.room === room &&
      cliente.readyState === WebSocket.OPEN
    ) {

      cliente.send(JSON.stringify({
        type: 'roomUsers',
        users: salas[room]
      }));
    }
  });
}