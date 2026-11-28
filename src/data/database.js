
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Ubicación del archivo donde se guardarán los datos
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const databasePath = path.join(currentDirectory, "database.json");

// Cargar los datos guardados o iniciar una base de datos vacía
let savedData = {
    players: [],
    characters: [],
    games: [],
    nextPlayerId: 1,
    nextCharacterId: 1,
    nextGameId: 1
};

if (fs.existsSync(databasePath)) {
    const fileContent = fs.readFileSync(databasePath, "utf-8");
    savedData = JSON.parse(fileContent);
}

// Datos disponibles para los controladores
export const players = savedData.players || [];
export const characters = savedData.characters || [];
export const games = savedData.games || [];

let nextPlayerId = savedData.nextPlayerId || 1;
let nextCharacterId = savedData.nextCharacterId || 1;
let nextGameId = savedData.nextGameId || 1;

// Guardar todos los datos en el archivo JSON
export function saveDatabase() {
    const data = {
        players,
        characters,
        games,
        nextPlayerId,
        nextCharacterId,
        nextGameId
    };

    const temporaryPath = `${databasePath}.tmp`;

    fs.writeFileSync(
        temporaryPath,
        JSON.stringify(data, null, 4),
        "utf-8"
    );

    fs.renameSync(temporaryPath, databasePath);
}

// Generar identificadores
export function generatePlayerId() {
    return nextPlayerId++;
}

export function generateCharacterId() {
    return nextCharacterId++;
}

export function generateGameId() {
    return nextGameId++;
}
