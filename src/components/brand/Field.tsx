/**
 * What is behind the whole window: a night sky with the edge of a planet's light, in the colour of the theme (src/index.css).
 * The page to read on rises in front of it, and leaves the sky to the first page.
 */
export function Field({ scene }: { scene: "home" | "chat" | "busy" }) {
  return (
    <div className="field" data-scene={scene} aria-hidden="true">
      <i className="sky" />
      <i className="pit" />
      <i className="grain" />
    </div>
  );
}
