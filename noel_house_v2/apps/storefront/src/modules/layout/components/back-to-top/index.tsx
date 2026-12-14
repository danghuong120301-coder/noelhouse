"use client"

import React from "react"
import { ArrowUpMini } from "@medusajs/icons"

const BackToTopButton = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  return (
    <button
      onClick={scrollToTop}
      type="button"
      aria-label="Lên đầu trang"
      title="Lên đầu trang"
      className="mr-16 sm:mr-20 group flex h-11 w-11 items-center justify-center rounded-full border border-[#DFBA73]/60 bg-[#EFE9DC] text-[#5C061C] shadow-md hover:bg-white hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
    >
      <ArrowUpMini className="h-5 w-5" />
    </button>
  )
}

export default BackToTopButton