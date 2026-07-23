// apps/web/src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import MapView from './components/MapView'
import Sidebar from './components/Sidebar'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
        <Sidebar />
        <main style={{ flex: 1, position: 'relative' }}>
          <MapView />
        </main>
      </div>
    </QueryClientProvider>
  )
}
