"use client";

import { Manrope } from "next/font/google";
import { motion } from "framer-motion";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const concepts = [
  {
    number: "01",
    title: "Conocimiento",
    description:
      "Aprender, compartir y descubrir nuevas perspectivas para el mundo dental.",
    detail: "El valor de aprender",
  },
  {
    number: "02",
    title: "Innovación",
    description:
      "Impulsar ideas que transforman nuestra manera de entender la odontología.",
    detail: "El impulso de crear",
  },
  {
    number: "03",
    title: "Experiencia",
    description:
      "Crear conexiones que dejan huella y generan nuevas oportunidades.",
    detail: "La conexión que inspira",
  },
];

export default function Info() {
  return (
    <section
      className={`${manrope.className} relative overflow-hidden bg-white text-[#2561e4] py-24 md:py-12`}
    >
      <div className="w-full max-w-6xl mx-auto px-6 md:px-10 lg:px-12">

        {/* Título principal */}
        <div className="pt-20 md:pt-28 pb-20 md:pb-24">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex items-center gap-3 mb-8"
          >
            <span className="w-8 h-[2px] bg-[#2561e4]" />
            <p className="text-xs md:text-sm text-black">
              UNA VISIÓN QUE NOS MUEVE
            </p>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="text-[clamp(3rem,8vw,7rem)] font-normal leading-[0.98] tracking-[-0.055em]"
          >
            El futuro comienza
            <br />
            con{" "}
            <span className="font-bold text-[#2561e4]">
              nuevas ideas.
            </span>
          </motion.h2>

          {/* Texto y elemento gráfico */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mt-12">

            <motion.p
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="max-w-xl text-base md:text-lg text-black leading-relaxed"
            >
              Creemos en el poder de las ideas, el conocimiento y las
              experiencias para inspirar una nueva forma de vivir
              la odontología.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.7, rotate: -45 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="hidden md:flex shrink-0 w-16 h-16 rounded-full border border-[#2561e4]/40 items-center justify-center"
            >
              <span className="text-3xl font-light">↘</span>
            </motion.div>
          </div>
        </div>

        {/* Separador animado */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="h-px bg-[#2561e4]/30 origin-left"
        />

        {/* Conceptos */}
        <div className="grid grid-cols-1 md:grid-cols-3">
          {concepts.map((item, index) => (
            <motion.article
              key={item.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.7,
                delay: index * 0.15,
              }}
              whileHover={{ y: -6 }}
              className="group relative flex flex-col min-h-[310px] py-10 md:py-12 md:px-7 first:md:pl-0 last:md:pr-0 border-b md:border-b-0 md:border-r last:border-r-0 border-[#2561e4]/20"
            >
              {/* Número y flecha */}
              <div className="flex justify-between items-start mb-10">
                <span className="text-sm tracking-widest text-gray-400">
                  / {item.number}
                </span>

                <motion.span
                  whileHover={{ rotate: 45, scale: 1.2 }}
                  className="text-2xl font-light"
                >
                  ↗
                </motion.span>
              </div>

              <div className="relative">
                <span className="absolute -top-12 right-0 text-7xl font-bold text-[#2561e4]/[0.045] pointer-events-none select-none">
                  {item.number}
                </span>

                <h3 className="relative text-2xl md:text-3xl font-semibold tracking-tight mb-3 transition-transform duration-500 group-hover:translate-x-2">
                  {item.title}
                </h3>
              </div>

              <p className="text-xs uppercase tracking-[0.15em] text-[#2561e4]/70 mb-5">
                {item.detail}
              </p>

              <p className="text-sm md:text-base leading-relaxed text-black max-w-xs">
                {item.description}
              </p>

              <div className="mt-auto pt-10">
                <div className="h-[2px] w-10 bg-[#2561e4] transition-all duration-700 ease-out group-hover:w-full" />
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
