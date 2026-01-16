const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_PATH = path.join(DATA_DIR, 'users.json');
const REMINDERS_PATH = path.join(DATA_DIR, 'reminders.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const initFile = (path, defaultContent = []) => {
    if (!fs.existsSync(path)) {
        fs.writeFileSync(path, JSON.stringify(defaultContent, null, 2));
    }
};

initFile(USERS_PATH);
initFile(REMINDERS_PATH);

const readFile = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

const writeFile = (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

const readUsers = () => readFile(USERS_PATH);
const writeUsers = (data) => writeFile(USERS_PATH, data);

const readReminders = () => readFile(REMINDERS_PATH);
const writeReminders = (data) => writeFile(REMINDERS_PATH, data);

module.exports = { readUsers, writeUsers, readReminders, writeReminders };
