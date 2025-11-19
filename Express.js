import express from 'express'; // Express keretrendszer importálása
import pool from './db.js'; // Adatbázis kapcsolat importálása

const app = express(); // Express alkalmazás létrehozása
app.use(express.json()); // JSON kérés törzs feldolgozása

const PORT = process.env.SERVER_PORT || 3000; // Szerver port beállítása

app.get('/fruits', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM fruits'); // Adatok lekérdezése az adatbázisból      
        res.json(rows); // Eredmények visszaküldése JSON formátumban
    } catch (error) {
        console.error('Hiba a gyümölcsök lekérdezésekor:', error);
        res.status(500).json({ error: 'Belső szerver hiba' }); // Hiba esetén válasz küldése
    }   
});

app.get('/fruits/:id', async (req, res) => {
    const fruitId = req.params.id;  
    try {
        const [rows] = await pool.query('SELECT * FROM fruits WHERE id = ?', [fruitId]); // Egy adott gyümölcs lekérdezése ID alapján
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Gyümölcs nem található' }); // Ha nincs találat, 404 válasz
        }
        res.json(rows[0]); // Találat visszaküldése JSON formátumban
    } catch (error) {
        console.error('Hiba a gyümölcs lekérdezésekor:', error);
        res.status(500).json({ error: 'Belső szerver hiba' }); // Hiba esetén válasz küldése
    }
});

app.post('/fruits', async (req, res) => {
    const { name, color, price } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO fruits (name, color, price) VALUES (?, ?, ?)',
            [name, color, price]
        );
        res.status(201).json({ id: result.insertId, name, color, price }); // Új gyümölcs létrehozása és visszaküldése
    } catch (error) {
        console.error('Hiba gyümölcs létrehozásakor:', error);
        res.status(500).json({ error: 'Belső szerver hiba' }); // Hiba esetén válasz küldése
    }
});

app.put('/fruits/:id', async (req, res) => {
    const fruitId = req.params.id;
    const { name, color, price } = req.body;
    try {
        const [result] = await pool.execute(    
            'UPDATE fruits SET name = ?, color = ?, price = ? WHERE id = ?',
            [name, color, price, fruitId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Gyümölcs nem található' }); // Ha nincs találat, 404 válasz
        }
        res.json({ id: fruitId, name, color, price }); // Frissített gyümölcs visszaküldése
    } catch (error) {
        console.error('Hiba gyümölcs frissítésekor:', error);
        res.status(500).json({ error: 'Belső szerver hiba' }); // Hiba esetén válasz küldése
    }
});

app.delete('/fruits/:id', async (req, res) => {
    const fruitId = req.params.id;
    try {
        const [result] = await pool.execute(
            'DELETE FROM fruits WHERE id = ?',
            [fruitId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Gyümölcs nem található' }); // Ha nincs találat, 404 válasz
        }
        res.status(204).send(); // Sikeres törlés esetén 204 válasz
    } catch (error) {
        console.error('Hiba gyümölcs törlésekor:', error);
        res.status(500).json({ error: 'Belső szerver hiba' }); // Hiba esetén válasz küldése
    }
});

app.listen(PORT, () => {
    console.log(`Szerver fut a http://localhost:${PORT} címen`);
});