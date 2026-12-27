type Props = { name: string; className?: string }

/** Drawn in public/icons.svg. Decorative: the text next to it carries the meaning. */
export function Icon({ name, className = '' }: Props) {
  return (
    <svg className={`ic ${className}`} aria-hidden="true">
      <use href={`/icons.svg?v=2#i-${name}`} />
    </svg>
  )
}

export const Arrow = () => <Icon name="arrow" className="flip" />
