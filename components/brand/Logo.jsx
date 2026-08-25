// Homely wordmark. Uses the asset from the approved prototype (public/homely-logo.png).
// When merged into the Homely repo, swap for that repo's canonical logo component.
export default function Logo({ height = 20 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/homely-logo.png"
      alt="Homely"
      style={{ display: "block", height, width: "auto" }}
    />
  );
}
