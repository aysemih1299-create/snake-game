const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

let players = {};

io.on('connection', (socket) => {
    console.log('Yeni oyuncu katıldı: ' + socket.id);

    socket.on('join', (data) => {
        players[socket.id] = { ...data, x: 0, y: 0, score: 10, tail: [] };
    });

    socket.on('player_update', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            players[socket.id].angle = data.angle;
            players[socket.id].score = data.score;
            players[socket.id].tail = data.tail;
        }
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
    });
});

setInterval(() => {
    io.emit('game_tick', { players: players });
}, 1000 / 30);

http.listen(3000, () => {
    console.log('Sunucu çalışıyor: http://localhost:3000');
});