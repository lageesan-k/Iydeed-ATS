'use client';

import { useEffect, useId, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
};

export type TabsProps = {
  items: TabItem[];
  defaultTab?: string;
  label: string;
};

export function Tabs({ items, defaultTab, label }: TabsProps) {
  const generatedId = useId();
  const [activeTab, setActiveTab] = useState(
    defaultTab && items.some((item) => item.id === defaultTab && !item.disabled)
      ? defaultTab
      : (items.find((item) => !item.disabled)?.id ?? ''),
  );

  useEffect(() => {
    if (!items.some((item) => item.id === activeTab && !item.disabled)) {
      setActiveTab(items.find((item) => !item.disabled)?.id ?? '');
    }
  }, [activeTab, items]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return;
    const currentIndex = enabled.findIndex((item) => item.id === activeTab);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      nextIndex = (currentIndex + 1) % enabled.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = enabled.length - 1;
    else return;
    event.preventDefault();
    const next = enabled[nextIndex];
    if (next) {
      setActiveTab(next.id);
      document.getElementById(`${generatedId}-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div className="iy-tabs">
      <div className="iy-tabs__list" role="tablist" aria-label={label}>
        {items.map((item) => (
          <button
            key={item.id}
            id={`${generatedId}-tab-${item.id}`}
            className="iy-tabs__tab"
            type="button"
            role="tab"
            aria-selected={activeTab === item.id}
            aria-controls={`${generatedId}-panel-${item.id}`}
            tabIndex={activeTab === item.id ? 0 : -1}
            disabled={item.disabled}
            onClick={() => setActiveTab(item.id)}
            onKeyDown={handleKeyDown}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          id={`${generatedId}-panel-${item.id}`}
          className="iy-tabs__panel"
          role="tabpanel"
          aria-labelledby={`${generatedId}-tab-${item.id}`}
          hidden={activeTab !== item.id}
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
