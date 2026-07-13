import { CountdownSection } from "@/components/CountdownSection";
import { Footer } from "@/components/Footer";
import { GiftsSection } from "@/components/GiftsSection";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { StorySection } from "@/components/StorySection";
import { WeddingDaySection } from "@/components/WeddingDaySection";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <StorySection />
        <WeddingDaySection />
        <CountdownSection />
        <GiftsSection />
      </main>
      <Footer />
    </>
  );
}
