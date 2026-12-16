'use client';

import type { LucideIcon } from 'lucide-react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, StatusBadge } from '@iydeed/ui';

type ListCardProps = {
  title: string;
  icon: LucideIcon;
  itemLabel: string;
  placeholder: string;
  items: string[];
  onChange: (items: string[]) => void;
};

export function ListCard({
  title,
  icon: Icon,
  itemLabel,
  placeholder,
  items,
  onChange,
}: ListCardProps) {
  const count = items.filter((item) => item.trim()).length;

  return (
    <section className="flex flex-col gap-4 rounded-card border border-border bg-bg-card p-6">
      <header className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-card-title">
          <span className="flex size-9 items-center justify-center rounded-control bg-bg-section text-text-secondary">
            <Icon aria-hidden="true" size={18} />
          </span>
          {title}
        </h2>
        <StatusBadge>{`${count} ${count === 1 ? 'item' : 'items'}`}</StatusBadge>
      </header>

      {items.length > 0 && (
        <ul className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li className="flex items-center gap-2" key={index}>
              <div className="flex-1">
                <Input
                  label={<span className="sr-only">{`${itemLabel} ${index + 1}`}</span>}
                  maxLength={300}
                  onChange={(event) =>
                    onChange(
                      items.map((current, i) => (i === index ? event.target.value : current)),
                    )
                  }
                  placeholder={placeholder}
                  value={item}
                />
              </div>
              {/* Quiet grey until hovered; the shared text button is brand orange and can't be recoloured. */}
              <button
                aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                className="flex size-10 shrink-0 items-center justify-center rounded-control text-text-helper transition-colors hover:bg-danger-bg hover:text-danger"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                type="button"
              >
                <Trash2 aria-hidden="true" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Button
        className="-ml-2 self-start"
        disabled={items.length >= 30}
        onClick={() => onChange([...items, ''])}
        type="button"
        variant="text"
      >
        <Plus aria-hidden="true" size={16} />
        {`Add ${itemLabel.toLowerCase()}`}
      </Button>
    </section>
  );
}
