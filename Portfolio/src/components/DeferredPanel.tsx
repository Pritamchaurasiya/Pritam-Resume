"use client";

import { Component, Suspense, useState, type ReactNode } from "react";

// Load a tool on first use, but keep its owner mounted for exit animations.
export function DeferredPanel({
  open,
  children,
  close,
}: {
  open: boolean;
  children: ReactNode;
  close: () => void;
}) {
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);
  if (!used && !open) return null;
  return (
    <PanelBoundary close={close} open={open}>
      <Suspense
        fallback={
          open ? (
            <div className="panel-notice" role="status">
              Loading…{" "}
              <button type="button" onClick={close}>
                Cancel
              </button>
            </div>
          ) : null
        }
      >
        {children}
      </Suspense>
    </PanelBoundary>
  );
}

// A visitor may still have an old tab open when the site publishes a new chunk.
class PanelBoundary extends Component<{
  children: ReactNode;
  open: boolean;
  close: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.open ? (
      <div className="panel-notice" role="alert">
        This panel couldn’t load. Check your connection and refresh the page.
        <button type="button" onClick={this.props.close}>
          Dismiss
        </button>
      </div>
    ) : null;
  }
}
