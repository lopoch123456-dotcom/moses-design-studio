import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/common/language-provider";
import { Footer } from "@/components/landing/footer";
export const metadata: Metadata = { title: "Installation and usage", description: "Moses Design Studio UI studies, source packages and learning-use permissions." };
export default function Page() { return <article className="page-enter mx-auto w-full max-w-3xl">
  <div className="typeset typeset-docs"><h1><T>Installation and usage</T></h1>
<h2><T>Use a component package</T></h2><p><T>Open an example, choose your framework, review its source and license, then copy the complete files and install only the dependencies your project needs.</T></p>
<p><T>Downloading source does not install dependencies or prove that your final application works. Verify the rendered result, interaction, keyboard behavior and cleanup in your own project.</T></p>
<p><Link href="/components"><T>Browse all</T></Link></p></div>
  <div className="mt-16"><Footer variant="docs" /></div>
</article>; }
