import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/oswald'
import './styles.css'
import './process.css'
import './responsive.css'
import './inquiry.css'
import App from './App'

const root = document.getElementById('root')!
const path = window.location.pathname.replace(/\/*$/, '/')
const app = <App path={path} />
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
