import Lenis from "lenis";

export function initLenis() {
    const lenis = new Lenis({
        lerp: .15,
        smoothWheel: true,
        autoRaf: true,
    })

    return lenis
}