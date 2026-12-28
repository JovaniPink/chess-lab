import Link from "next/link";
import { SITE_NAME } from "@/lib/site-config";

export default function NotFound() {
  return (
    <main className="app-frame">
      <section className="not-found-card" aria-labelledby="not-found-title">
        <p className="eyebrow">404 · {SITE_NAME}</p>
        <h1 id="not-found-title">Page not found.</h1>
        <p>
          That route is not part of the Chess Lab workspace. Return to the main board to replay the
          study, practice the five positions, or import a PGN.
        </p>
        <Link href="/" className="button-base button-primary button-md">
          Return to Chess Lab
        </Link>
      </section>
    </main>
  );
}
