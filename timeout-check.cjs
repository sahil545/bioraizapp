const { spawn } = require('child_process');

const child = spawn('npm', ['run', 'check'], {
  stdio: 'inherit',
  shell: true,
});

const timer = setTimeout(() => {
  console.error('\nCheck timed out after 20 seconds');
  child.kill('SIGTERM');
  process.exit(1);
}, 20000);

child.on('exit', (code) => {
  clearTimeout(timer);
  process.exit(code);
});
