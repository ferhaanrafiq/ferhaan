import Swup from 'swup';
import SwupMorphPlugin from 'swup-morph-plugin';
import gsap from 'gsap';
import { selectAll, selectByClass, selectById } from '../utils/select.js';
import SwupScriptsPlugin from '@swup/scripts-plugin';
import SwupHeadPlugin from '@swup/head-plugin';

export function initSwup() {
    const initTl = gsap.timeline();
    const initView = selectById('view-container');


    const swup = new Swup({
        animationSelector: false, // False because GSAP hooks handle animations
        plugins: [
            new SwupScriptsPlugin({
                head: true,
                body: true,
                optin: true, // data-swup-reload-script
            }),
            new SwupMorphPlugin({
                containers: ['#nav-links', '#menu-links']
            }),
            new SwupHeadPlugin({ persistAssets: true }),
        ]
    });

    gsap.set(initView, { opacity: 0 }, 0);

    initTl.to(initView, { opacity: 1, duration: "1" });


    // Exit transition
    swup.hooks.replace('animation:out:await', async () => {
        const tl = gsap.timeline();
        const view = selectById('swup');

        tl.to(view, { opacity: 0, duration: .1 }, 0)

        await tl
    });

    // Enter transition
    swup.hooks.replace('animation:in:await', async (d) => {
        console.log(d)
        const tl = gsap.timeline();
        const view = selectById('swup');

        gsap.set(view, { opacity: 0 }, 0);

        tl.to(view, { opacity: 1, duration: .35})

        await tl     
    });

    // Broadcast Swup lifecycle events for page-specific scripts
    swup.hooks.on('visit:start', (visit) => {
        window.dispatchEvent(new CustomEvent('swup:visit:start', { detail: visit }));
    });

    swup.hooks.on('content:replace', (visit) => {
        window.dispatchEvent(new CustomEvent('swup:content:replace', { detail: visit }));
    });

    swup.hooks.on('page:view', (visit) => {
        window.dispatchEvent(new CustomEvent('swup:page:view', { detail: visit }));
    });

    swup.hooks.on('visit:end', (visit) => {
        window.dispatchEvent(new CustomEvent('swup:visit:end', { detail: visit }));
    });

    return swup;
}
