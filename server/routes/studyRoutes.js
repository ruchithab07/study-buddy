import express from 'express';
import multer from 'multer';
import { 
    testAI, 
    uploadAndAnalyzePDF, 
    predictPYQ,
    getHistory, 
    chatWithPDF,         // Fixed: removed the 'clear' typo
    regenerateQuestions  // Added: you need to import this to use it below
} from '../controllers/aiController.js';
import auth from '../middleware/authMiddleware.js';
import { getTasks, addTask } from '../controllers/taskController.js';

import StudySession from '../models/StudySession.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/test-ai', testAI);
router.post('/upload', auth, upload.single('pdf'), uploadAndAnalyzePDF);
router.post('/chat', auth, chatWithPDF);
router.get('/history', auth, getHistory);
router.get('/tasks', auth, getTasks);
router.post('/tasks', auth, addTask);
router.post('/predict-pyq', auth, upload.single('pdf'), predictPYQ);

// This route will now work because regenerateQuestions is imported above
router.post('/regenerate', auth, regenerateQuestions);

router.delete('/history/:id', auth, async (req, res) => {
    try {
        await StudySession.findOneAndDelete({ 
            _id: req.params.id, 
            userId: req.user.id 
        });
        res.json({ msg: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;