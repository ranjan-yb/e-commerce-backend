// Run this in a Node.js file or REPL
const bcrypt = require('bcryptjs')
bcrypt.hash("admin123", 10).then(console.log);