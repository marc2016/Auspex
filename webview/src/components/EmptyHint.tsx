import React from 'react';

/** One-line hint shown where a view has nothing selected to show. */
export const EmptyHint: React.FC<{ text: string }> = ({ text }) => (
  <div
    className="empty-hint"
    style={{ padding: '10px 12px', fontSize: 12, lineHeight: 1.4, color: 'var(--text-secondary)' }}
  >
    {text}
  </div>
);
