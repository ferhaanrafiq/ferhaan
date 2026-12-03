import Swup from 'swup';
import SwupMorphPlugin from 'swup-morph-plugin';
import gsap from 'gsap';
import { selectAll, selectByClass, selectById } from '../utils/select.js';
import SwupScriptsPlugin from '@swup/scripts-plugin';
import SwupHeadPlugin from '@swup/head-plugin';

export function initSwup() {
    const initView = selectById('swup');
    const ptcontainer = selectByClass('pt-container');
    const columns = selectAll('.pt-column');

    // Guard early before instantiating Swup
    if (columns.length === 0) return;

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

    // Initial landing transition
    gsap.set(ptcontainer, { pointerEvents: 'auto' });
    gsap.set(columns, { y: '0%' });
    if (initView) gsap.set(initView, { y: '10vh' });

    const initTl = gsap.timeline({
        onComplete: () => {
            gsap.set(columns, { y: '100%' });
            gsap.set(ptcontainer, { pointerEvents: 'none' });
        }
    });

    initTl.to(columns, {
        y: '-100%',
        duration: 0.7,
        ease: 'power2.inOut',
        stagger: 0.05,
        delay: 0.1
    }, 0);

    if (initView) {
        initTl.to(initView, {
            y: '0%',
            duration: 0.7,
            ease: 'power2.inOut'
        }, 0.05);
    }

    // Exit transition
    swup.hooks.replace('animation:out:await', async () => {
        const tl = gsap.timeline();
        const liveView = selectById('swup');

        gsap.set(ptcontainer, { pointerEvents: 'auto' });
        gsap.set(columns, { y: '100%' });

        if (liveView) {
            tl.to(liveView, {
                y: '-10vh',
                duration: 0.7,
                ease: 'power2.inOut'
            }, 0);
        }

        tl.to(columns, {
            y: '0%',
            duration: 0.7,
            ease: 'power2.inOut',
            stagger: 0.05
        }, 0);

        await tl;
    });

    // Enter transition
    swup.hooks.replace('animation:in:await', async () => {

        const tl = gsap.timeline();
        const liveView = selectById('swup');

        if (liveView) gsap.set(liveView, { y: '10vh' });

        tl.to(columns, {
            y: '-100%',
            duration: 0.7,
            ease: 'power2.inOut',
            stagger: 0.05
        }, 0);

        if (liveView) {
            tl.to(liveView, {
                y: '0%',
                duration: 0.7,
                ease: 'power2.inOut'
            }, 0.05);
        }

        await tl;

        gsap.set(columns, { y: '100%' });
        gsap.set(ptcontainer, { pointerEvents: 'none' });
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
