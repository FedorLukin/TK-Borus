import { cpSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const work = mkdtempSync(join(tmpdir(), 'borus-'))
const folder = 'tk-borus-preview'
const output = resolve('tk-borus-vps.tar.gz')
try {
  const bundle = join(work, folder)
  mkdirSync(bundle)
  for (const file of ['Dockerfile', 'compose.yaml', 'nginx.conf', 'deploy.sh']) {
    copyFileSync(file, join(bundle, file))
  }
  cpSync('dist', join(bundle, 'dist'), { recursive: true })
  writeFileSync(join(bundle, '.env'), 'BUILD_TARGET=prebuilt\n')
  execFileSync('tar', ['-czf', output, '-C', work, folder])
  console.log(output)
} finally {
  rmSync(work, { recursive: true, force: true })
}
