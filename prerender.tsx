import { renderToString } from 'react-dom/server'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import App from './src/App'
import { pages, notFound } from './src/catalog'

const template = await readFile('dist/index.html', 'utf8')
for (const page of [...pages, notFound]) {
  const target = page === notFound ? 'dist/404.html' : 'dist' + page.path + 'index.html'
  const html = template
    .replace(
      '<title>ТК Борус</title>',
      '<title>' +
        page.title +
        ' — ТК Борус</title>\n    <meta name="description" content="' +
        page.summary +
        '" />',
    )
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + renderToString(<App path={page.path} />) + '</div>',
    )
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html)
}
console.log('Generated ' + pages.length + ' pages and 404.html')
