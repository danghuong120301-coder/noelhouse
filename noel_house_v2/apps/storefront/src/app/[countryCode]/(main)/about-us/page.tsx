"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Tangerine } from "next/font/google"
import { motion } from "framer-motion"

const tangerine = Tangerine({
  weight: ["400", "700"],
  subsets: ["latin"],
})

type CarouselProps = {
  images: string[]
  alt: string
}

// Lớp chất liệu giấy mỹ thuật vân sần mịn (Cotton/Watercolor Paper Texture) phủ toàn trang
const TexturedCreamPaperOverlay = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-45 mix-blend-multiply select-none"
    >
      <svg className="w-full h-full">
        <filter id="about-cotton-paper-texture">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="4"
            seed="8"
            result="fineNoise"
          />
          <feDiffuseLighting
            in="fineNoise"
            lightingColor="#FFFDF8"
            surfaceScale="1.35"
          >
            <feDistantLight azimuth="45" elevation="62" />
          </feDiffuseLighting>
        </filter>
        <rect
          width="100%"
          height="100%"
          filter="url(#about-cotton-paper-texture)"
        />
      </svg>
    </div>
  )
}

// Cụm 3 trái châu Giáng sinh thắt nơ nét khắc cổ điển (Vintage Etching Ornaments) màu đỏ Burgundy
const VintageBurgundyOrnaments = () => {
  return (
    <svg
      viewBox="0 0 260 320"
      fill="none"
      aria-hidden="true"
      className="w-44 sm:w-52 lg:w-60 h-auto text-[#7A0B1D] opacity-90 select-none pointer-events-none drop-shadow-[0_3px_4px_rgba(122,11,29,0.12)]"
    >
      <defs>
        {/* Vân nét khắc sọc mảnh tạo độ bóng cổ điển cho trái châu */}
        <pattern
          id="etching-lines"
          width="4"
          height="4"
          patternTransform="rotate(28)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="#7A0B1D"
            strokeWidth="1.2"
          />
        </pattern>
        <pattern
          id="etching-dense"
          width="2.6"
          height="2.6"
          patternTransform="rotate(28)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="2.6"
            stroke="#7A0B1D"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>

      {/* DÂY TREO 3 TRÁI CHÂU */}
      <line x1="65" y1="0" x2="65" y2="95" stroke="#7A0B1D" strokeWidth="1.3" />
      <line x1="175" y1="0" x2="175" y2="62" stroke="#7A0B1D" strokeWidth="1.4" />
      <line x1="112" y1="0" x2="112" y2="175" stroke="#7A0B1D" strokeWidth="1.4" />

      {/* TRÁI CHÂU 1 (BÊN TRÁI - NHỎ HƠN, NẰM LỚP SAU) */}
      <g transform="translate(65, 138)">
        <circle cx="0" cy="0" r="36" fill="#F3ECE0" stroke="#7A0B1D" strokeWidth="1.5" />
        {/* Bóng khắc bên trái */}
        <path
          d="M -10 -34 A 36 36 0 0 0 -10 34 A 24 36 0 0 1 -10 -34 Z"
          fill="url(#etching-dense)"
        />
        <circle cx="0" cy="0" r="36" fill="url(#etching-lines)" opacity="0.45" />
        {/* Ánh sáng phản chiếu */}
        <ellipse cx="14" cy="-12" rx="6" ry="12" transform="rotate(-25 14 -12)" fill="#F7F1E5" />
        {/* Chóp & Nơ */}
        <rect x="-6" y="-42" width="12" height="6" rx="1" fill="#7A0B1D" />
        <path
          d="M 0 -42 C -18 -54, -28 -44, -14 -37 C -24 -32, -16 -24, 0 -39 C 16 -24, 24 -32, 14 -37 C 28 -44, 18 -54, 0 -42 Z"
          fill="#7A0B1D"
        />
        <path d="M -3 -39 L -18 -20 M 3 -39 L 18 -18" stroke="#7A0B1D" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* TRÁI CHÂU 2 (GÓC TRÊN BÊN PHẢI) */}
      <g transform="translate(175, 114)">
        <circle cx="0" cy="0" r="46" fill="#F3ECE0" stroke="#7A0B1D" strokeWidth="1.6" />
        {/* Bóng khắc đậm bên trái */}
        <path
          d="M -8 -45 A 46 46 0 0 0 -8 45 A 28 46 0 0 1 -8 -45 Z"
          fill="url(#etching-dense)"
        />
        <circle cx="0" cy="0" r="46" fill="url(#etching-lines)" opacity="0.5" />
        {/* Vệt sáng phản chiếu */}
        <path
          d="M 12 -30 C 24 -22, 28 -4, 20 14"
          stroke="#F7F1E5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Chóp trái châu */}
        <rect x="-7" y="-53" width="14" height="7" rx="1.5" fill="#7A0B1D" />
        <circle cx="0" cy="-56" r="3.5" stroke="#7A0B1D" strokeWidth="1.4" fill="none" />
        {/* Nơ ruy-băng */}
        <path
          d="M 0 -51 C -24 -68, -38 -52, -18 -44 C -32 -37, -20 -27, 0 -47 C 20 -27, 32 -37, 18 -44 C 38 -52, 24 -68, 0 -51 Z"
          fill="#7A0B1D"
        />
        {/* Hai dải ruy-băng rủ xuống */}
        <path
          d="M -4 -47 Q -18 -30 -28 -22 M 4 -47 Q 22 -28 32 -16"
          stroke="#7A0B1D"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>

      {/* TRÁI CHÂU 3 (PHÍA DƯỚI TRUNG TÂM - NỔI BẬT NHẤT) */}
      <g transform="translate(112, 232)">
        <circle cx="0" cy="0" r="52" fill="#F3ECE0" stroke="#7A0B1D" strokeWidth="1.8" />
        {/* Bóng khắc đậm nửa dưới trái */}
        <path
          d="M -12 -50 A 52 52 0 0 0 38 35 A 45 45 0 0 1 -12 -50 Z"
          fill="url(#etching-dense)"
        />
        <circle cx="0" cy="0" r="52" fill="url(#etching-lines)" opacity="0.55" />
        {/* Vệt sáng bóng */}
        <path
          d="M 14 -34 C 28 -24, 33 -4, 24 16"
          stroke="#F7F1E5"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Chóp trái châu */}
        <rect x="-8" y="-60" width="16" height="8" rx="1.5" fill="#7A0B1D" />
        <circle cx="0" cy="-63" r="4" stroke="#7A0B1D" strokeWidth="1.5" fill="none" />
        {/* Nơ ruy-băng lớn */}
        <path
          d="M 0 -57 C -28 -76, -44 -58, -20 -49 C -36 -41, -22 -30, 0 -53 C 22 -30, 36 -41, 20 -49 C 44 -58, 28 -76, 0 -57 Z"
          fill="#7A0B1D"
        />
        {/* Dải ruy-băng uốn lượn */}
        <path
          d="M -5 -53 Q -22 -34 -34 -24 M 5 -53 Q 25 -32 38 -18"
          stroke="#7A0B1D"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

// Component Carousel hình dạng DỌC (3:4) có nút < > bấm chuyển hình
const VerticalImageCarousel = ({ images, alt }: CarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  return (
    <div className="relative w-full aspect-[3/4] overflow-hidden shadow-md group">
      {images.map((src, index) => (
        <div
          key={src}
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          <Image src={src} alt={`${alt} ${index + 1}`} fill className="object-cover" />
        </div>
      ))}

      <button
        onClick={handlePrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0F2E24]/70 text-[#F3EADB] flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-[#0F2E24] transition-all cursor-pointer shadow-lg"
        aria-label="Previous image"
      >
        &#10094;
      </button>

      <button
        onClick={handleNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0F2E24]/70 text-[#F3EADB] flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-[#0F2E24] transition-all cursor-pointer shadow-lg"
        aria-label="Next image"
      >
        &#10095;
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {images.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === currentIndex ? "bg-[#F3EADB] w-5" : "bg-[#F3EADB]/50"
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// Component hiệu ứng chữ đánh máy (Typewriter Effect)
const TypewriterText = ({ text }: { text: string }) => {
  const letters = Array.from(text)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  }

  const letterVariants = {
    hidden: { opacity: 0, y: 5 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6, margin: "0px 0px -100px 0px" }}
      className="inline-block"
    >
      {letters.map((letter, index) => (
        <motion.span key={index} variants={letterVariants} className="inline-block">
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </motion.span>
  )
}



export default function AboutPage() {
  const section1Images = [
    "/images/about-us-1a.jpg",
    "/images/about-us-1b.jpg",
    "/images/about-us-1c.jpg",
    "/images/about-us-1d.jpg",
  ]

  const section2Images = [
    "/images/about-us-2a.jpg",
    "/images/about-us-2b.jpg",
    "/images/about-us-2c.jpg",
    "/images/about-us-2d.jpg",
  ]

  const section3Images = [
    "/images/about-us-3.1.jpg",
    "/images/about-us-3.2.jpg",
    "/images/about-us-3c.jpg",
    "/images/about-us-4b.jpg",
  ]

  // Đồng bộ nền kem giấy mỹ thuật lên toàn trang
  useEffect(() => {
    const body = document.body
    const prevBg = body.style.backgroundColor
    body.style.backgroundColor = "#EFE8D8"
    return () => {
      body.style.backgroundColor = prevBg
    }
  }, [])

  return (
    <div className="relative w-full min-h-screen text-[#5b554b]">
      {/* Lớp vân giấy mỹ thuật sần nhẹ phủ toàn màn hình */}
      <TexturedCreamPaperOverlay />

      <div className="relative z-10 content-container pt-8 pb-16 lg:pt-12 lg:pb-24 max-w-7xl mx-auto px-6">
        {/* HEADER TRANG */}
        <div className="relative -top-2 lg:-top-4 -ml-2 sm:-ml-4 lg:-ml-6 text-left mb-10 lg:mb-14 max-w-7xl mx-auto">
          <h1 className="font-sans text-[#0F2E24] tracking-tight flex items-baseline justify-start">
            <span className="font-light tracking-wide text-2xl sm:text-3xl lg:text-4xl">
              Về chúng tôi
            </span>
          </h1>
        </div>

        {/* SECTION 1: Carousel Trái - Text Phải */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start mb-24 lg:mb-36">
          {/* Cụm 3 trái châu đỏ burgundy rủ xuống ở góc phải khoảng trống */}
          <div className="hidden md:block absolute -top-20 right-0 lg:-top-24 lg:right-2 z-0">
            <VintageBurgundyOrnaments />
          </div>

          <div className="relative z-10 w-full">
            <VerticalImageCarousel images={section1Images} alt="Noel House Story" />
          </div>

          <div className="relative z-10 flex flex-col justify-start pt-2 lg:pt-6">
            <h2 className="flex flex-col font-serif text-[#0F2E24] text-[4.5rem] sm:text-[5.5rem] lg:text-[6.5rem] xl:text-[7.5rem] leading-[0.88] tracking-tight font-normal select-none mb-8 lg:mb-10">
              <span>
                <TypewriterText text="Our" />
              </span>
              <span className="pl-12 lg:pl-20">
                <TypewriterText text="Story" />
              </span>
            </h2>

            <div className="space-y-4 text-sm lg:text-base leading-relaxed lg:leading-loose text-[#5b554b] text-justify">
              <p>
                Noel House bắt đầu từ một ý niệm đơn thuần: tạo ra một không gian lưu giữ trọn vẹn sự ấm áp, lung linh và phép màu của mùa đông phương Tây ngay trong lòng gia đình bạn. Chúng tôi tin rằng Giáng sinh không chỉ là một ngày lễ, mà là khoảnh khắc của sự gắn kết, nơi những ký ức đẹp đẽ nhất được gợi mở qua ánh nến và hương thơm.
              </p>
              <p>
                Mỗi sản phẩm tại Noel House — từ những cây thông tươi ngát hương gỗ, chiếc vòng nguyệt quế thủ công, cho đến các set quà tặng nến thơm tinh xảo — đều được chăm chút tỉ mỉ từ khâu lựa chọn nguyên liệu đến phong cách đóng gói.
              </p>
              <p>
                Chúng tôi thổi hồn nét sang trọng cổ điển vào từng góc nhỏ, giúp bạn kiến tạo một không gian sống đầy hoài niệm, ấm áp và đong đầy tình yêu thương bên những người trân quý trong mùa lễ hội năm nay.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 2: Text Trái - Carousel Phải */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start mb-24 lg:mb-36 overflow-hidden">
          <div className="flex flex-col justify-start pt-2 lg:pt-6 order-2 lg:order-1">
            <div className="flex flex-col items-end w-full select-none mb-8 lg:mb-10">
              <span className="font-serif italic text-[#0F2E24] text-[2.5rem] sm:text-[3.2rem] lg:text-[4rem] leading-none pr-4 lg:pr-8">
                <TypewriterText text="Since" />
              </span>
              <span className="font-sans font-bold text-[#0F2E24] text-[4.5rem] sm:text-[6.5rem] lg:text-[8rem] xl:text-[9rem] leading-none tracking-tight">
                <TypewriterText text="2026" />
              </span>
            </div>

            <div className="space-y-4 text-sm lg:text-base leading-relaxed lg:leading-loose text-[#5b554b] text-justify">
              <p>
                Được thành lập từ mùa Giáng sinh 2026, Noel House mang trong mình sứ mệnh tuyển chọn những sản phẩm quà tặng và trang trí chuẩn phong cách Châu Âu cổ điển, đáp ứng tiêu chuẩn khắt khe nhất về thẩm mỹ.
              </p>
              <p>
                Bộ sưu tập của chúng tôi đa dạng từ những chiếc nến thơm sáp đậu nành thủ công lan tỏa hương gỗ thông trầm ấm, các nhánh thông tươi nhập khẩu ngát hương, cho đến những set quà được thiết kế độc quyền chỉn chu từng chi tiết nhỏ.
              </p>
              <p>
                Mỗi sản phẩm gửi trao không chỉ là một vật phẩm trang trí, mà còn là lời chúc bình an, sự tinh tế và trọn vẹn yêu thương dành riêng cho không gian sống của bạn.
              </p>
            </div>
          </div>

          <div className="w-full order-1 lg:order-2">
            <VerticalImageCarousel images={section2Images} alt="Noel House Products" />
          </div>
        </div>

        {/* SECTION 3: Carousel Trái - Text Phải */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start overflow-hidden">
          <div className="w-full">
            <VerticalImageCarousel images={section3Images} alt="Noel House Trust" />
          </div>

          <div className="flex flex-col justify-start pt-2 lg:pt-6">
            <h2 className="flex flex-col font-serif text-[#0F2E24] text-[4.5rem] sm:text-[5.5rem] lg:text-[6.5rem] xl:text-[7.5rem] leading-[0.88] tracking-tight font-normal select-none mb-8 lg:mb-10">
              <span>
                <TypewriterText text="True" />
              </span>
              <span className="pl-12 lg:pl-20">
                <TypewriterText text="Care" />
              </span>
            </h2>

            <div className="space-y-4 text-sm lg:text-base leading-relaxed lg:leading-loose text-[#5b554b] text-justify">
              <p>
                Tại Noel House, chúng tôi tin rằng giá trị lớn nhất của một món quà không chỉ dừng lại ở vẻ đẹp bên ngoài, mà còn nằm ở cảm xúc chân thật và sự chỉn chu trong từng chi tiết nhỏ nhất.
              </p>
              <p>
                Từ khâu đóng gói tỉ mỉ với hộp quà nơ gập sang trọng, lớp thiệp viết tay đong đầy tâm tư, cho đến dịch vụ chăm sóc khách hàng tận tình — mọi trải nghiệm của bạn đều được chúng tôi trân trọng và lắng nghe.
              </p>
              <p>
                Sự tận tâm ấy chính là cam kết uy tín giúp Noel House tự hào trở thành người đồng hành đáng tin cậy, mang đến cho bạn và những người thân yêu một mùa lễ hội trọn vẹn niềm vui và ấm áp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}