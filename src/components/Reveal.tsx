import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(true)
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            io.disconnect()
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      // transition-delay 必须留在「变化后」的样式里：CSS 过渡的时序参数取自 after-change style，
      // 若在翻转 shown 的同一次提交里把 delay 移除，本次淡入会拿到 delay:0，阶梯入场失效。
      style={{ transitionDelay: `${delay}ms` }}
      className={
        shown
          ? 'opacity-100 translate-y-0 transition-all duration-500 ease-out'
          : 'opacity-0 translate-y-3 transition-all duration-500 ease-out'
      }
    >
      {children}
    </div>
  )
}
