module.exports = {
  apps: [{
    name: 'renderer',
    script: './server.js', // your entry file
    watch: false // Set to false, or use ignore_watch: ["node_modules", "out", "tmp", "*.log"]
  }]
};
