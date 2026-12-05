// The Advanced Troubleshooting canvas is its own designed artefact (world-pixel geometry, its own
// --at-* palette, which user-interface/styles/signal.css defines for both themes). It was built on a border-box base;
// .sig-site gives it that back inside the design's content-box world.
export function ToolFrame({ children }: { children: React.ReactNode }) {
  return <div className="sig-site">{children}</div>;
}
