import React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Fade from 'embla-carousel-fade';
import dashboardImg from '@/assets/hero/dashboard.png';
import interviewImg from '@/assets/hero/interview.png';
import candidatesImg from '@/assets/hero/candidates.png';

const slides = [
    { id: 1, image: dashboardImg, alt: "AI Recruitment Dashboard" },
    { id: 2, image: interviewImg, alt: "AI Video Interview" },
    { id: 3, image: candidatesImg, alt: "Ranked Candidate List" }
];

const HeroCarousel = () => {
    const [emblaRef] = useEmblaCarousel({ loop: true, duration: 20 }, [
        Autoplay({ delay: 3000, stopOnInteraction: false }),
        Fade()
    ]);

    return (
        <div className="absolute inset-0 z-0 bg-white" ref={emblaRef}> {/* Light background */}
            <div className="flex h-full w-full">
                {slides.map((slide) => (
                    <div className="flex-[0_0_100%] h-full w-full relative" key={slide.id}>
                        {/* Image with zoom effect */}
                        <img
                            src={slide.image}
                            alt={slide.alt}
                            className="w-full h-full object-cover animate-pan-slow opacity-60"
                        />
                        {/* Light Gradient Overlay for Dark Text Visibility - More Transparent */}
                        <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/50 to-white/10" />
                        <div className="absolute inset-0 bg-white/10 mix-blend-overlay" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HeroCarousel;
