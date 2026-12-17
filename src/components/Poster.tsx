import { useState } from 'react'

function PosterImage({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="poster poster--empty" aria-hidden="true">
        {name.trim().charAt(0).toUpperCase() || '?'}
      </div>
    )
  }
  return (
    <img
      className="poster"
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

/** La key reinicia el estado de error al cambiar de imagen. */
export function Poster(props: { src: string; name: string }) {
  return <PosterImage key={props.src} {...props} />
}
