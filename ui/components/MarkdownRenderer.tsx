import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";

import cn from "../lib/cn";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({
  content,
  className,
}: MarkdownRendererProps) {
  return (
    <div
      className={cn(
        "prose prose-lg max-w-none *:first:mt-0 *:first:pt-0",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-xl font-light uppercase leading-8">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-6 border-t border-neutral-500 pt-4 text-xl font-bold leading-8 first-of-type:border-t-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="pt-2 font-semibold leading-6">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="whitespace-pre-wrap pb-4 pt-2 font-light leading-relaxed">
              {children}
            </p>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="wrap-break-word"
            >
              {children}
            </a>
          ),
          strong: ({ children }) => (
            <strong className="font-medium">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => (
            <ul className="list-inside list-disc space-y-2 pb-4 pt-2 font-light">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-inside list-decimal space-y-2">{children}</ol>
          ),
          li: ({ children }) => <li className="">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500 bg-neutral-50 py-2 pl-4 italic">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isBlock = className?.startsWith("language-");
            if (isBlock) {
              return (
                <pre className="overflow-x-auto rounded-lg p-4">
                  <code className="font-mono text-sm">{children}</code>
                </pre>
              );
            }
            return (
              <code className="rounded px-1 py-0.5 font-mono text-sm">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
