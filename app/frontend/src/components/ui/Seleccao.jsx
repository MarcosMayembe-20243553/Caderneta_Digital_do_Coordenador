import { useId } from 'react'

// opcoes: [{ valor, texto }]
export function Seleccao({ rotulo, opcoes, vazio = 'Escolha…', ...props }) {
  const id = useId()
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} {...props}>
        <option value="">{vazio}</option>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>{o.texto}</option>
        ))}
      </select>
    </div>
  )
}
