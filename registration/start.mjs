import { mkdirSync, chownSync, chmodSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'

const directory = process.env.REGISTRATION_DIR || '/var/lib/eigi/singularity-registrations'
const uid = Number(execFileSync('id', ['-u', 'nginx'], { encoding: 'utf8' }).trim())
const gid = Number(execFileSync('id', ['-g', 'nginx'], { encoding: 'utf8' }).trim())
mkdirSync(directory, { recursive: true, mode: 0o700 })
chownSync(directory, uid, gid)
chmodSync(directory, 0o700)
const api = spawn(process.execPath, ['/opt/eigi-registration/server.mjs'], { stdio: 'inherit', uid, gid })
const nginx = spawn('/docker-entrypoint.sh', ['nginx', '-g', 'daemon off;'], { stdio: 'inherit' })
let stopping = false
let exitCode = 0
function stop(code = 0) {
  if (stopping) return
  stopping = true
  exitCode = code
  api.kill('SIGTERM')
  nginx.kill('SIGQUIT')
  setTimeout(() => { api.kill('SIGKILL'); nginx.kill('SIGKILL'); process.exit(code) }, 5000).unref()
}
api.on('exit', code => { if (!stopping) stop(code || 1) })
nginx.on('exit', code => { api.kill('SIGTERM'); process.exit(stopping ? exitCode : code || 1) })
api.on('error', () => stop(1))
nginx.on('error', () => stop(1))
process.on('SIGTERM', () => stop())
process.on('SIGINT', () => stop())
