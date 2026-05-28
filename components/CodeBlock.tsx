type Props = {
  lang?: string;
  filename?: string;
  children: string;
};

export function CodeBlock({ lang, filename, children }: Props) {
  return (
    <div className="my-5 rounded-lg overflow-hidden border border-[#0c2842]/15 bg-[#0c2842] text-[#fdf8ec]">
      {(filename || lang) && (
        <div className="flex items-center justify-between px-4 py-2 text-xs font-mono border-b border-white/10 bg-white/5">
          <span>{filename ?? ""}</span>
          <span className="opacity-60">{lang ?? ""}</span>
        </div>
      )}
      <pre className="px-4 py-4 overflow-x-auto text-sm leading-6">
        <code>{children}</code>
      </pre>
    </div>
  );
}
