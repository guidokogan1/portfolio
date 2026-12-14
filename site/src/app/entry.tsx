import '@fontsource-variable/inter-tight'
import '@fontsource-variable/space-grotesk'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './book.css'
import { createRoot } from 'react-dom/client'
import { identities, type IdentityId } from '../system/tokens'
import { Book } from './Book'

const id = (document.body.dataset.identity ?? 'sistema') as IdentityId
const identity = identities.find((candidate) => candidate.id === id)!

createRoot(document.getElementById('root')!).render(<Book identity={identity} />)
