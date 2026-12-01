"use client";
import IntroVideo from "@/components/introvideo/introvideo";
import Hero from "@/components/Hero/Hero";
import Marcas from "@/components/sections/Marcas";
import Info from "@/components/sections/Info";
import Evento from "@/components/sections/Eventos";
import Footer from "@/components/sections/Footer";
import Novedades from "@/components/sections/Novedades";
import Extra from "@/components/sections/Extra";

export default function Home() {
  return (
    <>
     <IntroVideo />
        <Hero/>
          <Novedades/>
           <Info/>
             <Evento/>
                <Marcas/>
                  <Extra/>
                    <Footer/>
    </>
  );
}