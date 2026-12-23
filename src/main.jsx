import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource/figtree/latin-400.css'
import '@fontsource/figtree/latin-500.css'
import '@fontsource/figtree/latin-700.css'
import '@fontsource/bricolage-grotesque/latin-800.css'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)
