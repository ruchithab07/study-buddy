import jwt from 'jsonwebtoken';

export default (req, res, next) => {
    // Look for the standard Authorization header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ msg: "No token, authorization denied" });
    }

    const token = authHeader.split(' ')[1]; // Extract token after "Bearer "

    try {
        // Use process.env.JWT_SECRET to match the controller
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "karnataka_secret_123");
        
        // Attach the whole decoded object (which contains the ID)
        req.user = decoded; 
        next();
    } catch (err) {
        res.status(401).json({ msg: "Token is not valid" });
    }
};