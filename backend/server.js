const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');
const connectDB = require('./config/db');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

// Connect to database (safe for both local and serverless)
connectDB().catch(() => {});

app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        res.status(500).json({ message: 'Database connection failed' });
    }
});

// Middleware to parse incoming requests
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve frontend static files (prevent bfcache/disk-cache of HTML pages after logout)
app.use(express.static(path.join(__dirname, '../frontend'), {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
        }
    }
}));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pets', require('./routes/petRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/get-in-touch', require('./routes/getInTouchRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));

// Fallback to index.html for root or SPA navigation
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

function getLocalNetworkIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        if (/virtual|vmware|vbox|wsl|hyper-v/i.test(name)) continue;
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

if (!process.env.VERCEL && require.main === module) {
    app.listen(port, '0.0.0.0', () => {
        const networkIP = getLocalNetworkIP();
        console.log(`PetCare-Pro app is running:`);
        console.log(`  Local:   http://localhost:${port}`);
        console.log(`  Phone:   http://${networkIP}:${port}`);
    });
}

module.exports = app;
