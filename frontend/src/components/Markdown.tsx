import ReactMarkdown from 'react-markdown';

const components = {
  h1: ({ ...props }) => <h1 className="text-yijing-gold text-lg font-bold mt-6 mb-3 border-b border-yijing-border pb-2" {...props} />,
  h2: ({ ...props }) => <h2 className="text-yijing-gold text-base font-bold mt-5 mb-2" {...props} />,
  h3: ({ ...props }) => <h3 className="text-yijing-gold text-sm font-bold mt-4 mb-2" {...props} />,
  p: ({ ...props }) => <p className="text-yijing-text text-sm leading-relaxed mb-3" {...props} />,
  strong: ({ ...props }) => <strong className="text-yijing-gold font-bold" {...props} />,
  em: ({ ...props }) => <em className="text-yijing-accent italic" {...props} />,
  ul: ({ ...props }) => <ul className="list-none space-y-1.5 mb-3 ml-1" {...props} />,
  ol: ({ ...props }) => <ol className="list-none space-y-1.5 mb-3 ml-1" {...props} />,
  li: ({ ...props }) => (
    <li className="flex gap-2 text-sm text-yijing-text">
      <span className="text-yijing-gold mt-0.5 shrink-0">✦</span>
      <span {...props} />
    </li>
  ),
  blockquote: ({ ...props }) => (
    <blockquote className="border-l-2 border-yijing-gold/40 pl-4 my-3 italic text-yijing-text-dim text-sm" {...props} />
  ),
  code: ({ ...props }) => (
    <code className="bg-yijing-bg/50 text-yijing-accent px-1.5 py-0.5 rounded text-xs" {...props} />
  ),
  hr: () => <hr className="border-yijing-border my-4" />,
};

export default function Markdown({ content }: { content: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
