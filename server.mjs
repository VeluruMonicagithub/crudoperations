import express from 'express';
import fs from 'fs/promises';
const app = express();
const PORT = 3000;
const DB_FILE = './db.json';
app.use(express.json());
const readData = async () => {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
};
const writeData = async (data) => {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
};
app.get('/students', async (req, res) => {
    try {
        const students = await readData();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error reading data" });
    }
});
app.post('/students', async (req, res) => {
    try {
        const students = await readData();
        const newStudent = {
            id: Date.now(), 
            ...req.body
        };
        students.push(newStudent);
        await writeData(students);
        res.status(201).json({ message: "Student added successfully", student: newStudent });
    } catch (error) {
        res.status(500).json({ message: "Error saving student" });
    }
});
app.put('/students', async (req, res) => {
    try {
        const { id, name, course, year } = req.body;
        let students = await readData();
        const index = students.findIndex(s => s.id === parseInt(id));
        if (index === -1) {
            return res.status(404).json({ message: "Student not found" });
        }
        students[index] = { ...students[index], name, course, year };
        await writeData(students);
        res.status(200).json({ message: "Student updated successfully", student: students[index] });
    } catch (error) {
        res.status(500).json({ message: "Error updating student" });
    }
});
app.delete('/students/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        let students = await readData();
        const studentExists = students.some(s => s.id === id);
        if (!studentExists) {
            return res.status(404).json({ message: "Student not found" });
        }
        const filteredStudents = students.filter(s => s.id !== id);
        await writeData(filteredStudents);
        res.status(200).json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting student" });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});