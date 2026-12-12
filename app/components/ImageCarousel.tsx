'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function ImageCarousel({ images }: { images: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  if (!images || images.length === 0) {
    return (
      <div className="aspect-[4/3] w-full bg-slate-900 flex items-center justify-center text-slate-400">
        No Image Provided
      </div>
    )
  }

  // Update dots when the user swipes
  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollPosition = scrollRef.current.scrollLeft
      const itemWidth = scrollRef.current.clientWidth
      // Calculate which slide we are on
      const newIndex = Math.round(scrollPosition / itemWidth)
      if (newIndex !== currentIndex) {
        setCurrentIndex(newIndex)
      }
    }
  }

  const scrollToSlide = (index: number, e: React.MouseEvent) => {
    e.preventDefault() // Stop navigation if inside a Link
    if (scrollRef.current) {
      const itemWidth = scrollRef.current.clientWidth
      scrollRef.current.scrollTo({
        left: itemWidth * index,
        behavior: 'smooth'
      })
    }
  }

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault()
    const newIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1
    scrollToSlide(newIndex, e)
  }

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault()
    const newIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1
    scrollToSlide(newIndex, e)
  }

  return (
    <div className="relative w-full aspect-[4/3] bg-slate-900 group overflow-hidden">
      
      {/* The Scrollable Area */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
      >
        {images.map((img, index) => (
          <div key={index} className="w-full h-full flex-shrink-0 snap-center">
            <img 
              src={img} 
              alt={`Image ${index + 1}`} 
              className="w-full h-full object-cover"
              loading={index === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      {/* Desktop Arrows (Hidden on Mobile) */}
      {images.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
          >
            <ChevronLeft size={20} />
          </button>
          
          <button 
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {images.length > 1 && (
        <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
          {images.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-white w-3' : 'bg-white/50'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}