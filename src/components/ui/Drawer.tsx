import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import IconBase from './IconBase'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  side?: 'left' | 'right'
  width?: string
  children?: ReactNode
  footer?: ReactNode
}

/** Slide-in side panel (used for donor detail / donation detail). */
export default function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  width = 'max-w-md',
  children,
  footer,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKey)
    }
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return createPortal(
    <div className={`fixed inset-0 z-[80] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-gray-900/50 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`surface-card absolute top-0 flex h-full w-full ${width} flex-col shadow-theme-xl transition-transform duration-300 ${
          side === 'right' ? 'right-0 border-l' : 'left-0 border-r'
        } ${open ? 'translate-x-0' : side === 'right' ? 'translate-x-full' : '-translate-x-full'}`}
        role="dialog"
        aria-label={title}
      >
        <header className="flex items-center justify-between border-b border-themed px-5 py-4">
          <h2 className="text-base font-semibold text-heading">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading"
            aria-label="Fechar"
          >
            <IconBase name="x" size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-themed px-5 py-4">{footer}</footer>}
      </aside>
    </div>,
    document.body
  )
}
