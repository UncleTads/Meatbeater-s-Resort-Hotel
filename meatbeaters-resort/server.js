const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Databases
const guestsDB = [];
const bookingsDB = [
    { date: '2026-07-28', room: 'Deluxe Suite 201', guest: 'John Doe', status: 'Confirmed' },
    { date: '2026-07-30', room: 'Villa 003', guest: 'Sarah Smith', status: 'Confirmed' }
];

// Mock Staff Database with Status & Schedules
const staffRoster = [
    { name: 'Kudzai Moyo', role: 'Cleaner', status: 'IN', schedule: '08:00 - 16:00 | Cleaning Suites 101-105' },
    { name: 'Blessing Ndlovu', role: 'Driver', status: 'IN', vehicle: 'Toyota Fortuner (ABG-4901)', schedule: '09:00 - 17:00 | Airport Pickups & Resort Shuttles' },
    { name: 'Tinashe Chitepo', role: 'Cleaner', status: 'ON LEAVE', schedule: 'N/A' },
    { name: 'Farai Zhou', role: 'Driver', status: 'OUT', vehicle: 'Mercedes Benz V-Class (AEB-1102)', schedule: '14:00 - 22:00 | Evening Dinner Drops' }
];

// API: Staff Login
app.post('/api/staff-login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'Admin' && password === 'MTB08') {
        return res.status(200).json({ success: true, message: 'Welcome Admin! Authenticated successfully.', roster: staffRoster });
    }
    return res.status(401).json({ success: false, message: 'Invalid Admin credentials!' });
});


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API: Guest Registration
app.post('/api/guest-register', (req, res) => {
    const { username, idNumber, address, country, gender, contact, email, password } = req.body;

    if (!username || !email || !contact || !idNumber || !password) {
        return res.status(400).json({ success: false, message: 'Please fill in all required fields!' });
    }

    const existingUser = guestsDB.find(g => g.email === email || g.idNumber === idNumber);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'Guest with this Email/ID already exists!' });
    }

    const newGuest = { username, idNumber, address, country, gender, contact, email, password };
    guestsDB.push(newGuest);

    return res.status(201).json({ 
        success: true, 
        message: 'Account created successfully! Redirecting you to the Welcome Page to Sign In...'
    });
});

// API: Guest Sign In
app.post('/api/guest-signin', (req, res) => {
    const { email, password } = req.body;
    const guest = guestsDB.find(g => g.email === email && g.password === password);

    if (guest) {
        return res.status(200).json({ success: true, message: 'Sign in successful!', guest });
    }
    return res.status(401).json({ success: false, message: 'Invalid Email or Password!' });
});

// API: Get Bookings Calendar
app.get('/api/bookings', (req, res) => {
    res.json(bookingsDB);
});

// API: Save Reservation
app.post('/api/save-reservation', (req, res) => {
    const reservation = req.body;
    bookingsDB.push({
        date: new Date().toISOString().split('T')[0],
        room: reservation.roomType,
        guest: reservation.guestEmail || 'Registered Guest',
        status: 'Confirmed'
    });

    // Allocate available driver
    const driver = staffRoster.find(s => s.role === 'Driver' && s.status === 'IN') || staffRoster[1];

    res.json({
        success: true,
        message: 'Reservation saved successfully!',
        allocatedDriver: driver,
        reservation
    });
});

app.listen(PORT, () => {
    console.log(`Meatbeater's Resort Server running on http://localhost:${PORT}`);
});