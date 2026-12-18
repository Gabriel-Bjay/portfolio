import type { ReactNode } from "react";

// The embed lives inside the widget's iframe, so it must not show the site header and footer
// that the root layout adds. The root layout is shared, so hide the header from here instead: the rule
// applies only while an element marked data-chat-embed is on the page.
export default function EmbedLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{"body:has([data-chat-embed]) > header, body:has([data-chat-embed]) > footer { display: none; }"}</style>
      {children}
    </>
  );
}
