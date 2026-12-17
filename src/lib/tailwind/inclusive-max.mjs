export default function inclusiveMax({ matchVariant }) {
  matchVariant("max", (size) => `@media (width <= ${size})`);
}
