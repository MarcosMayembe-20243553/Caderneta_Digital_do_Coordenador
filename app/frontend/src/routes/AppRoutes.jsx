import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.jsx'
import { AuthLayout } from '../components/layout/AuthLayout.jsx'
import { LoginPage } from '../pages/auth/LoginPage.jsx'
import { RegistoPage } from '../pages/auth/RegistoPage.jsx'
import { InicioPage } from '../pages/InicioPage.jsx'
import { NaoEncontradaPage } from '../pages/NaoEncontradaPage.jsx'
import { SemPermissaoPage } from '../pages/SemPermissaoPage.jsx'
import { AlunosPage } from '../pages/AlunosPage.jsx'
import { AlunoDetalhesPage } from '../pages/AlunoDetalhesPage.jsx'
import { AlunoFormPage } from '../pages/AlunoFormPage.jsx'
import { TurmaDetalhesPage } from '../pages/TurmaDetalhesPage.jsx'
import { TurmaFormPage } from '../pages/TurmaFormPage.jsx'
import { CadastrosPage } from '../pages/CadastrosPage.jsx'
import { TurmasPage } from '../pages/TurmasPage.jsx'
import { UtilizadoresPage } from '../pages/UtilizadoresPage.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { CAMINHOS, INICIO_POR_PERFIL } from './caminhos.js'
import { EsperarSessao, RotaProtegida, SoVisitantes } from './Guardas.jsx'

function RedireccionarInicio() {
  const { utilizador } = useAuth()
  return <Navigate to={INICIO_POR_PERFIL[utilizador.perfil] || CAMINHOS.semPermissao} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<EsperarSessao />}>
        <Route element={<SoVisitantes />}>
          <Route element={<AuthLayout />}>
            <Route path={CAMINHOS.login} element={<LoginPage />} />
            <Route path={CAMINHOS.registo} element={<RegistoPage />} />
          </Route>
        </Route>

        <Route element={<RotaProtegida />}>
          <Route element={<AppLayout />}>
            <Route path={CAMINHOS.inicio} element={<RedireccionarInicio />} />

            {Object.entries(INICIO_POR_PERFIL).map(([perfil, caminho]) => (
              <Route key={perfil} element={<RotaProtegida perfil={perfil} />}>
                <Route path={caminho} element={<InicioPage />} />
              </Route>
            ))}

            <Route element={<RotaProtegida permissao="turmas:ver" />}>
              <Route path={CAMINHOS.turmas} element={<TurmasPage />} />
            </Route>

            <Route element={<RotaProtegida permissao="utilizadores:gerir" />}>
              <Route path={CAMINHOS.utilizadores} element={<UtilizadoresPage />} />
            </Route>

            <Route element={<RotaProtegida permissao="turmas:ver" />}>
              <Route path="/turmas/:id" element={<TurmaDetalhesPage />} />
            </Route>

            <Route element={<RotaProtegida permissao="turmas:gerir" />}>
              <Route path="/turmas/nova" element={<TurmaFormPage />} />
              <Route path="/turmas/:id/editar" element={<TurmaFormPage />} />
              <Route path="/turmas/cadastros" element={<CadastrosPage />} />
            </Route>

            <Route element={<RotaProtegida permissao="alunos:ver" />}>
              <Route path="/alunos" element={<AlunosPage />} />
              <Route path="/alunos/:id" element={<AlunoDetalhesPage />} />
            </Route>

            <Route element={<RotaProtegida permissao="alunos:gerir" />}>
              <Route path="/alunos/novo" element={<AlunoFormPage />} />
              <Route path="/alunos/:id/editar" element={<AlunoFormPage />} />
            </Route>

            <Route path={CAMINHOS.semPermissao} element={<SemPermissaoPage />} />
            <Route path="*" element={<NaoEncontradaPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
