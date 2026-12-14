import React from 'react';
import DOMPurify from 'isomorphic-dompurify';

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Render HTML (from Tiptap) or inline markdown (`code`, **bold**, *italic*) cleanly.
 */
export function RichText({ text, className }: RichTextProps) {
  if (/^\s*<(p|h[1-6]|ul|ol|pre|blockquote|div)\b/i.test(text)) {
    return (
      <div
        className={`prose prose-invert max-w-none prose-code:rounded prose-code:border prose-code:border-[var(--code-border)] prose-code:bg-[var(--code-bg)] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.88em] prose-code:text-[var(--code-text)] prose-code:before:content-none prose-code:after:content-none ${
          className ?? ''
        }`}
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
      />
    );
  }

  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded border border-[var(--code-border)] bg-[var(--code-bg)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--code-text)]"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
          return (
            <strong key={idx} className="font-semibold text-[var(--text)]">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
          return (
            <em key={idx} className="italic">
              {token.slice(1, -1)}
            </em>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
}
