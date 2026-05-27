import { BigDaySection } from "@/components/BigDaySection";
import { CountdownSection } from "@/components/CountdownSection";
import { Footer } from "@/components/Footer";
import { GallerySection } from "@/components/GallerySection";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { HoneymoonSection } from "@/components/HoneymoonSection";
import { RsvpSection } from "@/components/RsvpSection";
import { StorySection } from "@/components/StorySection";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <StorySection />
        <BigDaySection />
        <CountdownSection />
        <GallerySection />
        <HoneymoonSection />
        <RsvpSection />
      </main>
      <Footer />
    </>
  );
}
