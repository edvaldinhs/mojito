import {useGSAP} from "@gsap/react";
import {ScrollTrigger, SplitText} from "gsap/all";
import gsap from "gsap";
import {useRef} from "react";

const Hero = () => {
    const videoRef = useRef();

    useGSAP(() => {
        const heroSplit = new SplitText('.title', {type: 'chars, words'});

        const paragraphSplit = new SplitText('.subtitle', {type: 'lines'});

        heroSplit.chars.forEach((char) => char.classList.add('text-gradient'));

        gsap.from(heroSplit.chars, {
            yPercent: 100,
            duration: 1.8,
            ease: 'expo.out',
            stagger: 0.05,
        });

        gsap.from(paragraphSplit.lines, {
            opacity: 0,
            yPercent: 100,
            duration: 1.8,
            ease: 'expo.out',
            stagger: 0.06,
            delay: 1,
        });

        const mm = gsap.matchMedia();

        const setupVideoScrub = ({start, end, pin}) => {
            const video = videoRef.current;

            let targetTime = 0;
            let disposed = false;
            let canSeek = true;
            let frameHandle = null;
            let frameTimeout = null;
            let rafHandle = null;
            let lastWrite = 0;

            const markFrameReady = () => {
                canSeek = true;
                frameHandle = null;
                if (frameTimeout !== null) {
                    clearTimeout(frameTimeout);
                    frameTimeout = null;
                }
            };

            // Mobile decoders can't keep up with a currentTime write on every tick.
            const tick = () => {
                if (disposed) return;
                rafHandle = requestAnimationFrame(tick);

                const now = performance.now();
                if (now - lastWrite < 1000 / 30 || !canSeek || video.seeking) return;
                if (Math.abs(video.currentTime - targetTime) <= 1 / 30) return;

                video.currentTime = targetTime;
                lastWrite = now;
                canSeek = false;

                if (typeof video.requestVideoFrameCallback === 'function') {
                    frameHandle = video.requestVideoFrameCallback(markFrameReady);
                    frameTimeout = setTimeout(markFrameReady, 100);
                } else {
                    canSeek = true;
                }
            };

            const attachScrub = () => {
                const duration = video.duration;
                if (!Number.isFinite(duration) || duration <= 0) return;

                ScrollTrigger.create({
                    trigger: video,
                    start,
                    end,
                    pin,
                    onUpdate: (self) => {
                        targetTime = self.progress * duration;
                    },
                    onRefresh: (self) => {
                        targetTime = self.progress * duration;
                    },
                });

                rafHandle = requestAnimationFrame(tick);
            };

            if (video.readyState >= 1) {
                attachScrub();
            } else {
                video.addEventListener('loadedmetadata', attachScrub, {once: true});
            }

            return () => {
                disposed = true;
                video.removeEventListener('loadedmetadata', attachScrub);
                if (rafHandle !== null) cancelAnimationFrame(rafHandle);
                if (frameHandle !== null && typeof video.cancelVideoFrameCallback === 'function') {
                    video.cancelVideoFrameCallback(frameHandle);
                }
                if (frameTimeout !== null) clearTimeout(frameTimeout);
            };
        };

        mm.add('(min-width: 768px)', () =>
            setupVideoScrub({start: 'center 60%', end: 'bottom top', pin: true})
        );
        mm.add('(max-width: 767px)', () =>
            setupVideoScrub({start: 'top 50%', end: '120% top', pin: true})
        );

        gsap.timeline({
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
            }
        })
            .to('.right-leaf', {y: 200}, 0)
            .to('.left-leaf', {y: -200}, 0);

        return () => mm.revert();
    })
    return (
        <>
        <section id="hero" className="noisy">
            <h1 className="title">MOJITO</h1>

            <img src="/images/hero-left-leaf.png" alt="left-leaf" className="left-leaf"/>
            <img src="/images/hero-right-leaf.png" alt="right-leaf" className="right-leaf"/>
            <div className="body">
                <div className="content">
                    <div className="space-y-5 hidden md:block">
                        <p>Cool. Crisp. Classic</p>
                        <p className="subtitle">
                            Sip the Spirit <br /> of Summer
                        </p>
                    </div>
                    <div className="view-cocktails">
                        <p className="subtitle">
                            Every cocktail on our menu is a blend of premium ingredients, creative flair, and timeless recipes — designed to delight your senses.
                        </p>
                        <a href="#cocktails">View Cocktails</a>
                    </div>
                </div>
            </div>
        </section>
        <div className="video absolute inset-0">
            <video
                ref={videoRef}
                src="/videos/output.mp4"
                poster="/images/under-img.jpg"
                muted
                playsInline
                preload="auto"
            />
        </div>
        </>
    )
}
export default Hero
