require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDatabase = require('./src/config/database');
const { seed } = require('./src/seed/seed');

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((item) => item.trim()), methods: ['GET', 'POST', 'DELETE'] },
});
app.set('io', io);

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  await connectDatabase();
  if (process.env.SEED_ON_START !== 'false') await seed();
  const port = Number(process.env.PORT || 5000);
  server.listen(port, () => console.log(`Reservation API listening on ${port}`));
}

start().catch((error) => { console.error('Startup failed:', error); process.exit(1); });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
  io.close();
  await mongoose.disconnect();
  server.close(() => process.exit(0));
});
