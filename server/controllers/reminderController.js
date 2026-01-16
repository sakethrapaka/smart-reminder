const { readReminders, writeReminders } = require('../utils/mockDb');

// Helper to generate ID
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

// @desc    Get all reminders for logged in user
// @route   GET /api/reminders
const getReminders = async (req, res) => {
    try {
        const allReminders = readReminders();
        const userReminders = allReminders.filter(r => r.userId === req.user.id);
        res.json(userReminders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new reminder
// @route   POST /api/reminders
// @access  Private
const createReminder = async (req, res) => {
    try {
        const { title, notes, date, time, notify, list = 'Reminders', priority = 'none' } = req.body;

        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }

        const allReminders = readReminders();

        const newReminder = {
            id: generateId(),
            userId: req.user.id,
            title,
            notes: notes || '',
            date: date || null,
            time: time || null,
            notify: !!notify,
            list,
            priority,
            isCompleted: false,
            createdAt: new Date().toISOString()
        };

        allReminders.push(newReminder);
        writeReminders(allReminders);

        res.status(201).json(newReminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update reminder
// @route   PUT /api/reminders/:id
// @access  Private
const updateReminder = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        let allReminders = readReminders();
        const index = allReminders.findIndex(r => r.id === id && r.userId === req.user.id);

        if (index === -1) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        // Prevent userId change
        delete updates.userId;
        delete updates.id;
        delete updates.createdAt;

        allReminders[index] = { ...allReminders[index], ...updates };
        writeReminders(allReminders);

        res.json(allReminders[index]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete reminder
// @route   DELETE /api/reminders/:id
// @access  Private
const deleteReminder = async (req, res) => {
    try {
        const { id } = req.params;
        let allReminders = readReminders();

        const newReminders = allReminders.filter(r => !(r.id === id && r.userId === req.user.id));

        if (newReminders.length === allReminders.length) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        writeReminders(newReminders);
        res.json({ message: 'Reminder removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getReminders,
    createReminder,
    updateReminder,
    deleteReminder
};
