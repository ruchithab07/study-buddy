process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import studyRoutes from './routes/studyRoutes.js';
import authRoutes from './routes/authRoutes.js';



const app = express();
const PORT = process.env.PORT || 5000;




app.use(cors({
    origin: '*', // This allows your mobile app via ngrok to connect
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Routes
app.use('/api/study', studyRoutes);
app.use('/api/auth', authRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Study Buddy Database Connected!"))
  .catch((err) => console.log("❌ DB Connection Error: ", err));

app.get('/', (req, res) => res.send("Study Buddy Server is Breathing! 🚀"));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));