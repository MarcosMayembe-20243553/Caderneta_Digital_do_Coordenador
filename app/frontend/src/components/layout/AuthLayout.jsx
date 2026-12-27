import { Outlet } from 'react-router'

export function AuthLayout() {
  return (
    <main className="ecra-central">
      <p className="marca">Caderneta Digital do Coordenador de Turno</p>
      <div className="cartao">
        <Outlet />
      </div>
    </main>
  )
}
