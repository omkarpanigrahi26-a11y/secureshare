// Simple authentication controller for demonstration
const authController = {
  register: (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // In a real app, you would save to database
    // For now, we'll just return success
    res.json({ 
      message: 'User registered successfully (simulated)',
      user: { id: Date.now(), username, email }
    });
  },
  
  login: (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    // In a real app, you would verify credentials
    // For now, we'll just return success
    res.json({ 
      message: 'Login successful (simulated)',
      user: { id: Date.now(), username: 'demo', email },
      token: 'demo_token_' + Date.now()
    });
  },
  
  getProfile: (req, res) => {
    res.json({ 
      user: { 
        id: 1, 
        username: 'demo', 
        email: 'demo@example.com',
        joinedDate: new Date().toISOString()
      }
    });
  }
};

module.exports = authController;