const { spawn } = require('child_process')
const path = require('path')

const backendDir = path.resolve(__dirname, '..')
const frontendDir = path.resolve(backendDir, '..')

let shuttingDown = false
const children = []

function startProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
    env: process.env,
  })

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return
    }

    console.log(`${name} stopped${signal ? ` with signal ${signal}` : ` with code ${code}`}.`)
    shutdown(code ?? 0)
  })

  children.push(child)
  return child
}

function shutdown(code = 0) {
  if (shuttingDown) {
    return
  }

  shuttingDown = true

  for (const child of children) {
    if (!child.killed) {
      child.kill()
    }
  }

  setTimeout(() => process.exit(code), 100)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

startProcess('Backend', 'npm', ['run', 'dev:backend'], backendDir)
startProcess('Frontend', 'npm', ['run', 'dev:frontend'], frontendDir)
