import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './klinik.css';

interface Props {
  label: string;
  items: string[];
  onSelect?: (item: string) => void;
}

interface Position {
  top: number;
  left: number;
}

export function Dropdown({ label, items, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPosition({ top: rect.bottom + 4, left: rect.left });
  }, [open]);

  return (
    <div className="dropdown">
      <button
        ref={buttonRef}
        type="button"
        className="cf-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open &&
        createPortal(
          <ul role="menu" className="dropdown-menu" style={{ top: position.top, left: position.left }}>
            {items.map(item => (
              <li key={item} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelect?.(item);
                    setOpen(false);
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}
