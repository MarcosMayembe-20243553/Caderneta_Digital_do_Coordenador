import { BrowserRouter } from 'react-router'
import { LimiteDeErro } from './components/LimiteDeErro.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { AppRoutes } from './routes/AppRoutes.jsx'

export default function App() {
  return (
    <LimiteDeErro>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </LimiteDeErro>
  )
}
