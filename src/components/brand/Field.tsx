/**
 * What is behind the whole window: a fire at the top and the edges, and the dark in front of it.
 * The dark rises when there is something to read, and leaves room to the fire on the first page.
 */
export function Field({ scene }: { scene: "home" | "chat" | "busy" }) {
  return (
    <div className="field" data-scene={scene} aria-hidden="true">
      <i className="fire" />
      <i className="pit" />
      <i className="grain" />
    </div>
  );
}
