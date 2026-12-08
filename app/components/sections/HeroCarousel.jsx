"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "../shared/Photo";

export default function HeroCarousel({ banners = [] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (paused || banners.length === 0) return undefined;
    const interval = window.setInterval(() => {
      setCurrentSlide((current) => (current + 1) % banners.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [paused, banners.length]);

  function changeSlide(direction) {
    setCurrentSlide((current) => (current + direction + banners.length) % banners.length);
  }

  if (banners.length === 0) {
    return null;
  }

  return (
    <div
      className="slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const distance = touchStartX.current - event.changedTouches[0].clientX;
        if (distance > 50) changeSlide(1);
        else if (distance < -50) changeSlide(-1);
        touchStartX.current = null;
      }}
      aria-label="Featured stories"
    >
      <div className="slider-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
        {banners.map((banner) => (
          <div className="slide" key={banner._id}>
            {banner.imageUrl && <Photo src={banner.imageUrl} alt={banner.title || ""} />}
            {(banner.title || banner.subtitle) && (
              <div className="slide-content">
                {banner.title && <h2>{banner.title}</h2>}
                {banner.subtitle && <p>{banner.subtitle}</p>}
                {banner.linkUrl && (
                  <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="slide-link">
                    Learn More
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {banners.length > 1 && (
        <>
          <button className="slider-arrow prev" type="button" aria-label="Previous slide" onClick={() => changeSlide(-1)}>‹</button>
          <button className="slider-arrow next" type="button" aria-label="Next slide" onClick={() => changeSlide(1)}>›</button>
          <div className="slider-nav">
            {banners.map((_, index) => (
              <button
                className={`slider-dot${index === currentSlide ? " active" : ""}`}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentSlide ? "true" : undefined}
                key={index}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}