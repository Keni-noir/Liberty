import { Hero } from "@/components/home/hero";
import { WhyLiberty } from "@/components/home/why-liberty";
import { SearchExplainer } from "@/components/home/search-explainer";
import { LibraryPreview } from "@/components/home/library-preview";
import { Newsletter } from "@/components/home/newsletter";
import { AiLaws } from "@/components/home/law-vs-ai";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyLiberty />
      <SearchExplainer />
      <AiLaws />
      <LibraryPreview />
      <Newsletter />
    </>
  );
}