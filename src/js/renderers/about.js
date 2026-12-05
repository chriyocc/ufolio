import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { addTrackedListener } from '../utils/cleanup.js';
import { setupCursorEffect } from './cursor.js';

export async function renderAbout() {
  const response = await fetch('/about.html');
  if(!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  
  document.getElementById('content-page').innerHTML = html;
  
  gsap.registerPlugin(ScrollTrigger);

  // Create loading overlay
  const loadingOverlay = document.createElement('div');
  loadingOverlay.className = 'start-page-loader';
  loadingOverlay.innerHTML = `
    <div class="loader-content">
      <div class="loader-line"></div>
      <div class="loader-text">LOADING PORTFOLIO</div>
      <div class="loader-progress">0%</div>
    </div>
  `;
  document.body.appendChild(loadingOverlay);

  // Disable scroll initially
  document.body.style.overflow = 'hidden';
  
  // Create and store Lenis instance (but don't start it yet)
  window.lenisInstance = new Lenis();
  window.lenisInstance.stop(); // Keep it stopped initially
  window.lenisInstance.on("scroll", ScrollTrigger.update);
  
  // Store the RAF callback for cleanup
  window.lenisRAF = (time) => {
    if (window.lenisInstance) {
      window.lenisInstance.raf(time * 1000);
    }
  };
  
  gsap.ticker.add(window.lenisRAF);
  gsap.ticker.lagSmoothing(0);

  // Loader animation
  const loaderTl = gsap.timeline();
  const loaderProgress = loadingOverlay.querySelector('.loader-progress');
  
  loaderTl
    .to('.loader-line', {
      scaleX: 1,
      duration: 1,
      ease: "power2.inOut",
      onUpdate: function() {
        const progress = Math.round(this.progress() * 100);
        loaderProgress.textContent = progress + '%';
      }
    })
    .to('.loader-content', {
      opacity: 0,
      y: -30,
      duration: 0.5,
      ease: "power2.in"
    })
    .to('.start-page-loader', {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.8,
      ease: "power3.inOut",
    });

  const tl = gsap.timeline({ 
    defaults: { ease: "power3.out" },
    delay: 2.5 // Start after loader
  });

  tl.from("nav", {
    y: -50,
    opacity: 0,
    duration: 0.5,
  })
    .from(".subtitle", {
      y: 10,
      opacity: 0,
      duration: 0.5,
    }, "-=0.2")
    .from(".side-text", {
      x: 10,
      opacity: 0,
      duration: 0.5,
    }, "-=0.2")
    .to(".scroll-indicator", {
      opacity: 1,
      y: -10,
      duration: 0.5,
      ease: "power2.out",
      onComplete: () => {
        loadingOverlay.remove();
        document.body.style.overflow = '';
        window.lenisInstance.start(); // Start smooth scrolling
      }
    }, "-=0.1");

  // Scroll-based nav animation
  gsap.fromTo("nav", 
    {
      y: 0
    },
    {
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
      y: -200,
      ease: "power1.out",
    }
  );

  // Fade out scroll indicator on scroll
  gsap.fromTo(".scroll-indicator", {
      y: 0,
    },
    {
    scrollTrigger: {
      trigger: ".name-wrapper",
      start: "top top",
      end: "+=300px",
      scrub: 1,
    },
    opacity: 0,
    y: -20,
    ease: "power1.out"
  });

  // Scroll-based side-text animation
  gsap.fromTo(".side-text", 
    {
      y: 0,
    },
    {
      scrollTrigger: {
        trigger: ".name-wrapper",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
      y: -400,
      opacity: 0,
      ease: "power1.out",
    }
  );

  // Floating logo animation
  gsap.to(".logo-jun-wrapper", {
    y: "+=10",
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  // Mouse movement effects
  const mouseMoveHandler = (e) => {
    const mouseX = e.clientX / window.innerWidth - 0.5;
    const mouseY = e.clientY / window.innerHeight - 0.5;

    gsap.to(".logo-jun-wrapper", {
      xPercent: mouseX * 5,
      yPercent: mouseY * 5,
      duration: 0.5,
      ease: "power2.out",
      overwrite: false,
    });

    gsap.to(".diagonal-line", {
      xPercent: mouseX * 7,
      yPercent: mouseY * 7,
      duration: 0.8,
      ease: "power2.out",
    });
  };
  
  addTrackedListener(document, "mousemove", mouseMoveHandler);

  // Resize handler
  const resizeHandler = () => {
    ScrollTrigger.refresh();
  };
  
  addTrackedListener(window, "resize", resizeHandler);

  // ============================================
  // #1: WHO I AM SECTION - Bold Text Reveal
  // ============================================
  setupWhoIAmAnimation();

  // ============================================
  // #2: MY SKILLS SECTION - Timeline Animation
  // ============================================
  setupSkillsAnimation();

  // ============================================
  // #3: CURSOR INVERSE CIRCLE EFFECT
  // ============================================
  setupCursorEffect();

  return true;
}

// ============================================
// WHO I AM: Progressive Bold Text Reveal
// ============================================
function setupWhoIAmAnimation() {
  const whoSection = document.querySelector(".who-i-am");
  const whoText = document.querySelector(".who-text");
  
  if (!whoSection || !whoText) return;

  // Create wrapper for text masking effect
  const textContent = whoText.textContent;
  whoText.innerHTML = `
    <span class="who-text-normal">${textContent}</span>
    <span class="who-text-bold">${textContent}</span>
  `;


  const boldText = document.querySelector(".who-text-bold");

  // Pin section and animate bold reveal
  gsap.timeline({
    scrollTrigger: {
      trigger: whoSection,
      start: "top top",
      end: "+=200%",
      scrub: 1,
      pin: true,
      pinSpacing: true,
    }
  })
  .to(boldText, {
    clipPath: "inset(0 0% 0 0)",
    duration: 1,
    ease: "power2.inOut"
  })
  .to(whoSection.querySelector(".who-content"), {
    opacity: 1,
    y: 0,
    duration: 0.3,
  }, 0);
}

// ============================================
// MY SKILLS: Timeline with Progress Animation
// ============================================
function setupSkillsAnimation() {
  const skillsSection = document.querySelector(".skills");
  if (!skillsSection || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const viewport = skillsSection.querySelector(".skills-viewport");
  const content = skillsSection.querySelector(".skills-content");
  const header = skillsSection.querySelector(".skills-header");
  const categories = [...content.querySelectorAll(".skill-category")];

  // Derive the timeline order from the headings in the document.
  header.insertAdjacentHTML("afterbegin", `
    <div class="skills-timeline" aria-hidden="true">
      <div class="timeline-line">
        <div class="skills-timeline-progress"></div>
        <div class="timeline-dots"></div>
      </div>
      <div class="timeline-labels"></div>
    </div>
  `);

  const dotContainer = header.querySelector(".timeline-dots");
  const labelContainer = header.querySelector(".timeline-labels");
  const acts = categories.map(category => {
    const solidTitle = category.querySelector(".category-title.solid");
    const gradientTitle = category.querySelector(".category-title.gradient");
    const details = category.querySelector(".skill-details");
    const dot = document.createElement("span");
    const label = document.createElement("span");
    dot.className = "marker-dot";
    label.className = "marker-label";
    label.textContent = solidTitle.textContent;
    dotContainer.append(dot);
    labelContainer.append(label);

    const reveal = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } })
      .fromTo(solidTitle, { opacity: 0, scale: 0.92, filter: "blur(6px)" }, {
        opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35,
      })
      .to(solidTitle, { opacity: 0, duration: 0.45 }, 0.55)
      .to(gradientTitle, { opacity: 1, duration: 0.45 }, 0.55)
      .fromTo(details, { opacity: 0, scale: 0.98, filter: "blur(4px)" }, {
        opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35,
      }, 0.2);

    return { category, dot, label, reveal };
  });

  skillsSection.classList.add("is-pinned");

  const moveContent = gsap.quickSetter(content, "y", "px");
  const fillProgress = gsap.quickSetter(header.querySelector(".skills-timeline-progress"), "scaleX");
  const playhead = { progress: 0 };
  let travel = 0;

  function render() {
    const offset = playhead.progress * travel;
    moveContent(-offset);
    fillProgress(playhead.progress);

    acts.forEach(({ dot, label, reveal, revealStart, revealEnd }, index) => {
      // Keep the first act readable on entry. Later acts resolve as they scroll into view.
      const revealProgress = index === 0
        ? 0.55 + offset / 220
        : (offset - revealStart) / (revealEnd - revealStart);
      const active = revealProgress >= 0.55;
      dot.classList.toggle("active", active);
      label.classList.toggle("active", active);
      reveal.progress(gsap.utils.clamp(0, 1, revealProgress));
    });
  }

  function measure() {
    const visibleHeight = viewport.clientHeight;
    travel = Math.max(0, content.offsetHeight - visibleHeight);
    acts.forEach(act => {
      const top = act.category.offsetTop;
      act.revealEnd = Math.min(travel, top - visibleHeight * 0.2);
      act.revealStart = Math.min(act.revealEnd - 1, top - visibleHeight * 0.85);
    });
    render();
  }

  measure();
  gsap.to(playhead, {
    progress: 1,
    ease: "none",
    onUpdate: render,
    scrollTrigger: {
      trigger: skillsSection,
      start: "top top",
      end: () => `+=${Math.max(window.innerHeight * 6, content.offsetHeight - viewport.clientHeight)}`,
      scrub: 1,
      pin: true,
      pinSpacing: true,
      onRefresh: measure,
    },
  });
}
