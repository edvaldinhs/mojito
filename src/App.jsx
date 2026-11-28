import gsap from "gsap";
import { ScrollTrigger, SplitText } from "gsap/all";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Cocktails from "./components/Cocktails.jsx";
import { ReactLenis } from 'lenis/react';

import 'lenis/dist/lenis.css';
import {useEffect, useRef, useState} from "react";
import About from "./components/About.jsx";
import Art from "./components/Art.jsx";
import Menu from "./components/Menu.jsx";
import Contact from "./components/Contact.jsx";

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });

const MOBILE_QUERY = '(max-width: 767px)';

const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(
        () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
    );

    useEffect(() => {
        const media = window.matchMedia(MOBILE_QUERY);
        const onChange = (event) => setIsMobile(event.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return isMobile;
};

const App = () => {
    const lenisRef = useRef();
    const isMobile = useIsMobile();

    useEffect(() => {
        const lenisInstance = lenisRef.current?.lenis;

        if (!lenisInstance) return;

        lenisInstance.on('scroll', ScrollTrigger.update);

        const updateLenis = (time) => {
            lenisInstance.raf(time * 1000);
        };

        gsap.ticker.add(updateLenis);
        gsap.ticker.lagSmoothing(0);

        return () => {
            lenisInstance.off('scroll', ScrollTrigger.update);
            gsap.ticker.remove(updateLenis);
        };
    }, [isMobile]);

    const main = (
        <main>
        <Navbar/>
        <Hero/>
        <Cocktails/>
        <About/>
        <Art/>
        <Menu/>
        <Contact/>
    </main>
    );

    // Native touch scrolling is smoother than JS-smoothed scrolling on phones.
    if (isMobile) return main;

    return (
        <ReactLenis
            root
            ref={lenisRef}
            options={{
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                smoothWheel: true,
            }}
        >
            {main}
        </ReactLenis>
    )
}

export default App
