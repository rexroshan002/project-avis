import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WebGLManager from './WebGLManager.js';

gsap.registerPlugin(ScrollTrigger);

class App {
  constructor() {
    this.webgl = new WebGLManager('webgl-canvas', () => {
      this.init3DScroll();
    });
    
    this.initDOMAnimations();
    this.loop();
  }
  initLogoInteraction() {
  const logo = document.querySelector('.interactive-logo');
  const chars = document.querySelectorAll('.char');

  logo.addEventListener('mouseenter', () => {
    gsap.to(chars, {
      x: () => gsap.utils.random(-5, 5),
      y: () => gsap.utils.random(-5, 5),
      rotation: () => gsap.utils.random(-10, 10),
      color: '#D40055',
      duration: 0.4,
      ease: 'back.out(1.7)',
      stagger: 0.02
    });
  });

  logo.addEventListener('mouseleave', () => {
    gsap.to(chars, {
      x: 0,
      y: 0,
      rotation: 0,
      color: '', // Reverts to CSS default
      duration: 0.6,
      ease: 'power3.out'
    });
  });
}
  initDOMAnimations() {
    const sections = gsap.utils.toArray('.section');
    sections.forEach((sec, i) => {
      const elements = sec.querySelectorAll('.eyebrow, .title, .section-title, .subtitle, .btn-pill');
      
      if (i === 0) {
        gsap.from(elements, {
          opacity: 0,
          y: 30,
          duration: 1.2,
          stagger: 0.15,
          ease: 'power3.out',
          delay: 0.5
        });
        return;
      }
  
      gsap.from(elements, {
        scrollTrigger: {
          trigger: sec,
          start: 'top 75%',
        },
        opacity: 0,
        y: 40,
        duration: 1,
        stagger: 0.1,
        ease: 'power2.out'
      });
    });
  }

  init3DScroll() {
    const bird = this.webgl.modelGroup;

    const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.smooth-scroll-wrapper',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 2, // Increased to 2 for a very "lazy", fluid lag effect
      // Optional: adds a smooth snap to the closest section
      snap: {
        snapTo: 1 / 7, // 1 / (total sections - 1)
        duration: 1,
        ease: "power2.inOut"
      }
    }
  });

    /**
     * SENIOR ARCHITECT TIP: SAFE ZONE LOGIC
     * We use x: 2.5 and x: -2.5. Since our text is constrained to 40vw-45vw,
     * this pushes the bird into the outer 15% of the screen, 
     * creating a physical "hallway" for the text in the middle.
     */

    // 1 -> 2: Discover (Move Far Left & Slightly Back)
    tl.to(bird.position, { x: -2.5, y: -0.5, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: 0.8, z: -0.2, ease: 'power1.inOut' }, '<');

    // 2 -> 3: Anatomy (Move Far Right)
    tl.to(bird.position, { x: 2.5, y: 0.2, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: -0.8, z: 0.2, ease: 'power1.inOut' }, '<');

    // 3 -> 4: Feeding (Move Far Left)
    tl.to(bird.position, { x: -2.5, y: -0.8, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: 0.7, z: -0.1, ease: 'power1.inOut' }, '<');

    // 4 -> 5: Migration (Move Far Right)
    tl.to(bird.position, { x: 2.5, y: 0.5, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: -0.9, z: 0.3, ease: 'power1.inOut' }, '<');

    // 5 -> 6: Photography (Move Far Left)
    tl.to(bird.position, { x: -2.5, y: -0.2, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: 0.8, z: -0.2, ease: 'power1.inOut' }, '<');

    // 6 -> 7: Conservation (Move Far Right)
    tl.to(bird.position, { x: 2.5, y: 0.8, z: -1, ease: 'power1.inOut' })
      .to(bird.rotation, { y: -0.7, z: 0.1, ease: 'power1.inOut' }, '<');

    // 7 -> 8: Community (The Finale - Move into Background Center)
    // We push z: -3 to move the bird behind where the text would be
    tl.to(bird.position, { x: 0, y: 2.5, z: -3, ease: 'power2.inOut' })
      .to(bird.rotation, { y: 0, z: 0, x: 0.2, ease: 'power2.inOut' }, '<');
  }

  loop() {
    this.webgl.update();
    requestAnimationFrame(this.loop.bind(this));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});