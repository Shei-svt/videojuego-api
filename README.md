# API REST - Videojuego por turnos

## Descripción

Este proyecto consiste en el desarrollo de una API REST para un videojuego basado en turnos. Su objetivo es permitir la gestión de jugadores, personajes y partidas, además de controlar las acciones que se realizan durante los combates.

La API fue desarrollada con Node.js y Express. Para almacenar la información se utiliza un archivo JSON, por lo que no es necesario configurar una base de datos externa.

## Tecnologías utilizadas

- Node.js
- Express
- JavaScript
- JSON
- Nodemon

## Funcionalidades

### Jugadores
- Registrar nuevos jugadores.
- Consultar la lista de jugadores.
- Buscar un jugador por su identificador.
- Actualizar la información del perfil.
- Consultar estadísticas de victorias y derrotas.
- Iniciar sesión.

### Personajes
- Crear personajes asociados a un jugador.
- Consultar todos los personajes.
- Filtrar personajes por jugador.
- Actualizar información de los personajes.
- Eliminar personajes.

Cada personaje cuenta con atributos como nombre, clase, nivel, salud, ataque, defensa y velocidad.

### Partidas
- Crear nuevas partidas.
- Invitar a otro jugador.
- Consultar las partidas disponibles.
- Filtrar partidas por estado.
- Consultar una partida específica.
- Unirse a una partida.
- Finalizar o cancelar partidas.
- Consultar el historial de acciones.

### Sistema de combate

El combate funciona por turnos y permite realizar diferentes acciones:

- **Atacar:** causar daño al personaje contrario.
- **Defender:** reducir el daño recibido.
- **Habilidad especial:** realizar un ataque especial.
- **Curar:** recuperar puntos de salud.

También se implementaron validaciones para controlar los turnos, evitar acciones de personajes derrotados, limitar la salud máxima y determinar automáticamente al ganador cuando un personaje llega a cero puntos de salud.

## Instalación

1. Descargar o clonar el proyecto.
2. Abrir la carpeta del proyecto en Visual Studio Code.
3. Abrir una terminal dentro de la carpeta.
4. Instalar las dependencias:

```bash
npm install
```

## Ejecución

Para iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

También se puede ejecutar en modo normal:

```bash
npm start
```

El servidor utiliza el puerto `3001`.

Dirección local:

```text
http://localhost:3001
```

## Endpoints principales

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/register` | Registrar jugador |
| POST | `/api/login` | Iniciar sesión |
| GET | `/api/players` | Listar jugadores |
| GET | `/api/players/:id` | Consultar jugador |
| PUT | `/api/players/:id` | Actualizar jugador |
| GET | `/api/players/:id/statistics` | Consultar estadísticas |
| GET | `/api/characters` | Listar personajes |
| POST | `/api/characters` | Crear personaje |
| PUT | `/api/characters/:id` | Actualizar personaje |
| DELETE | `/api/characters/:id` | Eliminar personaje |
| POST | `/api/games` | Crear partida |
| GET | `/api/games` | Listar partidas |
| GET | `/api/games/:id` | Consultar partida |
| POST | `/api/games/:id/join` | Unirse a una partida |
| POST | `/api/games/:id/actions` | Ejecutar acción de combate |
| GET | `/api/games/:id/history` | Consultar historial |
| PUT | `/api/games/:id/finish` | Finalizar partida |
| PUT | `/api/games/:id/cancel` | Cancelar partida |

## Almacenamiento de información

La información se guarda en el archivo `src/data/database.json`. De esta manera, los registros se mantienen después de detener y volver a iniciar el servidor.

El proyecto no requiere una base de datos externa para funcionar.

## Estructura del proyecto

```text
videojuego-api/
│
├── src/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── data/
│   │   ├── database.js
│   │   └── database.json
│   │
│   └── server.js
│
├── package.json
└── package-lock.json
```

## Pruebas

Los endpoints pueden probarse utilizando Postman, enviando solicitudes HTTP y verificando las respuestas de la API.

