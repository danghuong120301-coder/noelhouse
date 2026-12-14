'use client'

import LocalizedClientLink from "@modules/common/components/localized-client-link"


const Hero = () => {

  return (
    <div className="w-full">
      {/* HERO BANNER - FULL VIEWPORT, NỀN ĐỎ CHẤM BI CHUẨN XÁC */}
      <section className="relative min-h-screen w-full bg-[#5C061C] bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:24px_24px] flex flex-col justify-between items-center text-center px-4 overflow-visible select-none pt-32 sm:pt-40 pb-16">
        
        {/* HỆ THỐNG TUYẾT RƠI DÀY ĐẶC & ĐA TẦNG */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
          {/* --- BÔNG TUYẾT LỚN & RÕ --- */}
          <div className="absolute text-white text-2xl animate-snow-slow top-[-10%] left-[4%] drop-shadow-[0_0_8px_rgba(255,255,255,1)]">❄</div>
          <div className="absolute text-white/90 text-3xl animate-snow-medium top-[-10%] left-[18%] drop-shadow-[0_0_10px_rgba(255,255,255,1)]" style={{ animationDelay: '1.2s' }}>❅</div>
          <div className="absolute text-white/80 text-xl animate-snow-fast top-[-10%] left-[32%] drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]" style={{ animationDelay: '2.5s' }}>❄</div>
          <div className="absolute text-white/95 text-3xl animate-snow-slow top-[-10%] left-[55%] drop-shadow-[0_0_10px_rgba(255,255,255,1)]" style={{ animationDelay: '0.4s' }}>❅</div>
          <div className="absolute text-white/85 text-2xl animate-snow-medium top-[-10%] left-[74%] drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" style={{ animationDelay: '1.8s' }}>❄</div>
          <div className="absolute text-white/90 text-2xl animate-snow-fast top-[-10%] left-[91%] drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" style={{ animationDelay: '0.9s' }}>❅</div>

          {/* --- BÔNG TUYẾT TRUNG BÌNH & NHỎ --- */}
          <div className="absolute text-white/70 text-base animate-snow-medium top-[-10%] left-[10%]" style={{ animationDelay: '2.1s' }}>❆</div>
          <div className="absolute text-white/60 text-lg animate-snow-slow top-[-10%] left-[25%]" style={{ animationDelay: '3.2s' }}>❄</div>
          <div className="absolute text-white/75 text-base animate-snow-fast top-[-10%] left-[42%]" style={{ animationDelay: '0.7s' }}>❅</div>
          <div className="absolute text-white/65 text-lg animate-snow-medium top-[-10%] left-[63%]" style={{ animationDelay: '1.5s' }}>❆</div>
          <div className="absolute text-white/70 text-base animate-snow-slow top-[-10%] left-[83%]" style={{ animationDelay: '2.8s' }}>❄</div>

          {/* --- DẠNG CHẤM TRÒN LỚN --- */}
          <div className="absolute w-4 h-4 bg-white rounded-full animate-snow-slow top-[-10%] left-[2%] opacity-90 shadow-[0_0_12px_white]"></div>
          <div className="absolute w-3.5 h-3.5 bg-white rounded-full animate-snow-medium top-[-10%] left-[14%] opacity-85 shadow-[0_0_10px_white]" style={{ animationDelay: '1.5s' }}></div>
          <div className="absolute w-4 h-4 bg-white rounded-full animate-snow-fast top-[-10%] left-[28%] opacity-95 shadow-[0_0_12px_white]" style={{ animationDelay: '0.3s' }}></div>
          <div className="absolute w-3 h-3 bg-white rounded-full animate-snow-slow top-[-10%] left-[38%] opacity-90 shadow-[0_0_8px_white]" style={{ animationDelay: '2.2s' }}></div>
          <div className="absolute w-4 h-4 bg-white rounded-full animate-snow-medium top-[-10%] left-[50%] opacity-90 shadow-[0_0_10px_white]" style={{ animationDelay: '0.9s' }}></div>
          <div className="absolute w-3.5 h-3.5 bg-white rounded-full animate-snow-fast top-[-10%] left-[67%] opacity-95 shadow-[0_0_10px_white]" style={{ animationDelay: '1.8s' }}></div>
          <div className="absolute w-4 h-4 bg-white rounded-full animate-snow-slow top-[-10%] left-[80%] opacity-90 shadow-[0_0_12px_white]" style={{ animationDelay: '0.6s' }}></div>
          <div className="absolute w-3 h-3 bg-white rounded-full animate-snow-medium top-[-10%] left-[96%] opacity-85 shadow-[0_0_9px_white]" style={{ animationDelay: '2.4s' }}></div>

          {/* --- DẠNG CHẤM TRÒN VỪA & NHỎ --- */}
          <div className="absolute w-2.5 h-2.5 bg-white rounded-full animate-snow-medium top-[-10%] left-[7%] opacity-75 shadow-[0_0_6px_white]" style={{ animationDelay: '0.7s' }}></div>
          <div className="absolute w-2 h-2 bg-white rounded-full animate-snow-fast top-[-10%] left-[22%] opacity-80 shadow-[0_0_5px_white]" style={{ animationDelay: '1.8s' }}></div>
          <div className="absolute w-2.5 h-2.5 bg-white rounded-full animate-snow-slow top-[-10%] left-[46%] opacity-70" style={{ animationDelay: '2.8s' }}></div>
          <div className="absolute w-2 h-2 bg-white rounded-full animate-snow-medium top-[-10%] left-[59%] opacity-85 shadow-[0_0_5px_white]" style={{ animationDelay: '0.4s' }}></div>
          <div className="absolute w-2.5 h-2.5 bg-white rounded-full animate-snow-fast top-[-10%] left-[70%] opacity-75" style={{ animationDelay: '1.1s' }}></div>
          <div className="absolute w-2 h-2 bg-white rounded-full animate-snow-slow top-[-10%] left-[88%] opacity-80 shadow-[0_0_6px_white]" style={{ animationDelay: '1.9s' }}></div>
        </div>

        {/* CONTAINER TRUNG TÂM: CHỨA CHỮ VÀ CÂY THÔNG CÂN ĐỐI */}
        <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden px-4 select-none z-10 my-auto">
          
{/* 1. LỚP NỀN CHỮ: Phụ đề & Chữ Christmas */}
          <div className="absolute z-10 flex flex-col items-center text-center w-full max-w-7xl px-4 top-4 sm:top-6 left-1/2 -translate-x-1/2 gap-1 sm:gap-2">
            <span 
              className="text-white text-xl sm:text-3xl lg:text-4xl tracking-wider drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] font-normal"
              style={{ fontFamily: "'Shadows Into Light', cursive" }}
            >
              Design your holiday with the perfect spruce tree for
            </span>
            <h1 
              className="text-[22vw] sm:text-[18vw] lg:text-[16vw] 2xl:text-[220px] text-white capitalize drop-shadow-[6px_6px_0px_rgba(0,0,0,0.3)] tracking-normal leading-none pt-4 sm:pt-6"
              style={{ fontFamily: "'DelaGothicOne', cursive" }}
            >
              Christmas
            </h1>
          </div>
          
{/* 3. LỚP NỘI DUNG PHỤ: Nút khám phá & Mô tả góc phải (Đã chỉnh xích xuống dưới) */}
        <div className="absolute inset-0 z-30 pointer-events-none flex justify-between items-end max-w-[1600px] mx-auto p-4 sm:p-8 pb-12 sm:pb-16 lg:pb-20">
          
          {/* Nút Khám Phá Ngay - Nhỏ gọn, bo tròn mềm mại, viền & bóng đen đậm chất Header */}
          <div className="pointer-events-auto">
            <LocalizedClientLink
              href="/store"
              className="group relative inline-flex items-center gap-3 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-[#DFBA73] bg-[#DFBA73]/10 backdrop-blur-md border border-[#DFBA73]/30 hover:border-[#DFBA73] hover:bg-[#DFBA73]/20 hover:shadow-[0_0_20px_rgba(223,186,115,0.2)] transition-all duration-300"
            >
              <span className="tracking-widest uppercase">KHÁM PHÁ NGAY</span>
              
              {/* Icon mũi tên thanh mảnh với hiệu ứng trượt nhẹ khi hover */}
              <svg 
                className="w-4 h-4 stroke-[#DFBA73] transition-transform duration-300 group-hover:translate-x-1" 
                fill="none" 
                viewBox="0 0 24 24" 
                strokeWidth="1.5"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" 
                />
              </svg>
            </LocalizedClientLink>
          </div>

        {/* Mô tả ngắn góc phải */}
        <div className="hidden lg:block pointer-events-auto max-w-xs text-white text-right">
          <h3 className="font-bold text-base sm:text-lg text-[#FFD166] drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]">
            Since 2026
          </h3>
          <p className="text-sm text-white/90 mt-1 drop-shadow-[1px_1px_0px_rgba(0,0,0,1)] leading-relaxed"
            style={{ fontFamily: "'Amatic SC', cursive" }}> 
            "NoelHouse will accompany you, bringing meaningful and cozy gifts to your loved ones."
          </p>
        </div>

      </div>

        </div>

{/* KHUNG GỘP CHUNG: DÙNG LỚP ĐỘC LẬP ĐỂ GIỮ MẢNG TUYẾT CỐ ĐỊNH VÀ CHO PHÉP QUẢ CẦU DỊCH CHUYỂN TỰ DO */}
<div className="absolute z-20 bottom-[45px] sm:bottom-[20px] left-0 w-full pointer-events-none">
  


  {/* 2. QUẢ CẦU TUYẾT: Thoải mái dùng translate-y dịch xuống mà không ảnh hưởng mảng tuyết */}
<div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 translate-y-[20px] sm:translate-y-[35px] lg:translate-y-[150px] flex justify-center items-end pointer-events-auto">
    <img 
      src="/images/ha6.png" 
      alt="Snow Globe Christmas" 
      className="w-[70vw] sm:w-[45vw] lg:w-[35vw] max-w-[520px] aspect-[4/5] object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.5)]"
    />
  </div>

</div>


      </section>
    </div>
  )
}

export default Hero