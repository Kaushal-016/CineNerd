import { app } from "./app";
import cors from "@elysiajs/cors";

app
.use(cors(
  {
    origin: ['http://localhost:5173', 'https://cinenerd.online' ],
    credentials: true,
    exposeHeaders: ['Set-Cookie'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
))


.listen({
  port: 3000,
  hostname: '0.0.0.0'
})

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
