// Modulos necesarios
const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

// Configuración de la base de datos
const uri = "mongodb+srv://admin:123@cluster0.tz018.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const client = new MongoClient(uri);
const dbName = "sudoku";
let db;

// Conexión a la base de datos
async function connectDB() {
    try {

        await client.connect();
        db = client.db(dbName);
        console.log("Conectado a la base de datos");

    } catch (error) {

        console.error("Error al conectar con la base de datos:", error);

    }

}

// Crear instancia de Express
const app = express();

// Middleware
app.use(cors({

    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true

}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar puerto de escucha
app.listen(3000, "0.0.0.0", () => {

    console.log("Escucho en el puerto 3000");

});

// GET /api/scores -> Devuelve todas las puntuaciones
app.get("/api/scores", async (req, res) => {

    try {

        const scores = await db.collection("scores").find().toArray();
        res.json(scores);

    } catch (error) {

        console.error("Error al obtener las puntuaciones:", error);
        res.status(500).json({ error: "Error al obtener las puntuaciones" });

    }

});

// POST /api/scores -> Crea una nueva puntuación
app.post("/api/scores", async (req, res) => {

    try {
        const { name, seconds_spent, mode } = req.body;

        if (!name || !seconds_spent || !mode) {

            return res.status(400).json({ error: "Faltan campos obligatorios" });

        }

        const newScore = {
            name,
            seconds_spent: parseInt(seconds_spent, 10),
            mode // (easy, medium, hard)
        };

        const result = await db.collection("scores").insertOne(newScore);
        
        res.json({ _id: result.insertedId, ...newScore });

    } catch (error) {

        console.error("Error al crear la puntuación:", error);
        res.status(500).json({ error: "Error al crear la puntuación" });

    }

});

connectDB();