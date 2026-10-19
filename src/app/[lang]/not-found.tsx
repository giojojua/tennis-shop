import { NotFoundText } from "@/components/NotFoundText";

export default function NotFound() {
  return (
    <main className="container" style={{ paddingBlock: "clamp(48px, 10vw, 120px)", display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
      <NotFoundText />
    </main>
  );
}
