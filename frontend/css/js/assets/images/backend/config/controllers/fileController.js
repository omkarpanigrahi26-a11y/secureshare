// Simple file controller for demonstration
const fileController = {
  uploadFile: (req, res) => {
    // In a real app, you would handle file upload
    res.json({ 
      message: 'File upload endpoint (simulated)',
      file: {
        id: Date.now(),
        name: req.body.name || 'demo.txt',
        size: req.body.size || 1024,
        uploaded: new Date().toISOString()
      }
    });
  },
  
  getFiles: (req, res) => {
    res.json({ 
      files: [
        {
          id: 1,
          name: 'example.pdf',
          type: 'pdf',
          size: 1024000,
          uploadDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    });
  }
};

module.exports = fileController;