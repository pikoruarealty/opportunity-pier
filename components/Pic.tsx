type Props = { name: string; w: number; h: number; alt: string; sizes?: string; className?: string }
export default function Pic({ name, w, h, alt, sizes = '100vw', className }: Props) {
  return <img className={className} src={`/img/${name}-l.webp`} srcSet={`/img/${name}-s.webp 800w, /img/${name}-l.webp ${w}w`} sizes={sizes} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
}
