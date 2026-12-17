import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { navigate } from '../hooks/useHashRoute'

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string
  replace?: boolean
}

export function Link({ to, replace, onClick, ...props }: Props) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    navigate(to, { replace })
  }

  return <a href={`#${to}`} onClick={handleClick} {...props} />
}
