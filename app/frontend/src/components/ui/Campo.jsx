import { useId } from 'react'

export function Campo({ rotulo, ...props }) {
  const id = useId()
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} {...props} />
    </div>
  )
}
