import Link from "next/link";
import Image from "next/image";

export default function StageEntry() {
  return (
    <main className="entry-page">
      <Image src="/media/logo-light.png" alt="SAAZ Research & Development" width={226} height={88} priority />
      <p>Website inauguration stage</p>
      <Link href="/launch">Open the ceremony</Link>
    </main>
  );
}
