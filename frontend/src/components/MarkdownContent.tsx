import React from "react";

export const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCode = false;
  let codeBuffer: string[] = [];

  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-teal-300 text-sm font-mono"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith("```")) {
      if (!inCode) {
        inCode = true;
        codeBuffer = [];
      } else {
        inCode = false;
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-4 p-4 rounded-xl bg-slate-950 text-teal-200 text-sm font-mono overflow-x-auto border border-violet-500/25"
          >
            <code>{codeBuffer.join("\n")}</code>
          </pre>
        );
      }
      return;
    }

    if (inCode) {
      codeBuffer.push(line);
      return;
    }

    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={idx} className="font-display text-lg font-semibold mt-5 mb-2 text-violet-600 dark:text-violet-300">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={idx} className="font-display text-2xl font-bold mt-4 mb-3">
          {line.slice(3)}
        </h2>
      );
    } else if (line.trim().startsWith("- ")) {
      elements.push(
        <li key={idx} className="ml-5 list-disc text-slate-700 dark:text-slate-300 leading-relaxed my-1">
          {renderInline(line.trim().slice(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(line.trim())) {
      elements.push(
        <li key={idx} className="ml-5 list-decimal text-slate-700 dark:text-slate-300 leading-relaxed my-1">
          {renderInline(line.trim().replace(/^\d+\.\s/, ""))}
        </li>
      );
    } else if (line.trim() === "") {
      elements.push(<div key={idx} className="h-2" />);
    } else {
      elements.push(
        <p key={idx} className="text-slate-700 dark:text-slate-300 leading-relaxed my-1.5">
          {renderInline(line)}
        </p>
      );
    }
  });

  return <div className="space-y-1">{elements}</div>;
};
