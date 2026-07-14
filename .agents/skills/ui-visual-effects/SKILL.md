---
name: ui-visual-effects
description: Guides and templates for implementing premium visual effects (Scroll reveals, staggers, parallax, layout animations, and physics) in modern React interfaces.
---

# UI Visual Effects Skill

This skill provides implementation patterns and instructions for creating premium, high-converting visual effects for user interfaces. All effects are 100% client-side and fully compatible with static hosting environments such as Firebase Hosting.

## Table of Effects

| Effect | Technology | Purpose & Usage |
| :--- | :--- | :--- |
| **Reveal on Scroll** | Framer Motion (`whileInView`) | Smooth fade-in/up reveals when sections enter the viewport. |
| **Text Line Stagger** | Framer Motion (variants) | Ethereal staggered entry for headlines and hero texts. |
| **Floating Ingredients** | Framer Motion (keyframes) | Micro-animations representing floating/hovering elements in 3D-like depth. |
| **Shared Underline/Tabs** | Framer Motion (`layoutId`) | Layout transitions where underlines/tabs glide smoothly to the active state. |
| **Hero Parallax** | Framer Motion (`useScroll`) | Depth effect where background layers scroll slower than foreground layers. |
| **Story Section Pin** | GSAP ScrollTrigger | Pinning sections horizontally or vertically as user scrolls to reveal a story. |
| **Horizontal Shelf** | Embla Carousel | Lightweight, smooth horizontal swiping shelf for projects/cards. |
| **Hover Image Swap** | CSS transition + React State | Elegant preview swapping when hover triggers active image indices. |
| **Card Depth** | CSS `transform` + `box-shadow` | Interactive perspective shifts responding to pointer moves. |
| **Drawer Panel** | Radix UI / Shadcn | Slide-out overlay panels for carts, menus, or details. |
| **Sticky Purchase Panel** | CSS `position: sticky` | High-visibility floating action panels sticking to viewport borders. |
| **Add-to-Cart Feedback** | Framer Motion | Playful animations showing items flying into action zones. |
| **Tracking Timeline** | CSS Grid + State transitions | Sequential visual progress steps indicating process flow. |
| **Gradient Light** | CSS `radial-gradient` | Moving custom mouse lights / ambient glow behind text. |
| **Section Mask Reveal** | CSS `mask` / `clip-path` + Motion | Dramatic shapes expanding or contracting to transition pages. |

---

## Implementation Patterns

### 1. Scroll Reveal (`whileInView`)
```tsx
import { motion } from 'framer-motion';

export function ScrollReveal({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

### 2. Text Line Stagger (Variants)
```tsx
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 }
  }
};

const itemVariants = {
  hidden: { y: "100%", opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
  }
};

export function StaggeredText({ lines }) {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {lines.map((line, idx) => (
        <div key={idx} style={{ overflow: 'hidden' }}>
          <motion.p variants={itemVariants}>{line}</motion.p>
        </div>
      ))}
    </motion.div>
  );
}
```

### 3. Shared Underline (`layoutId`)
```tsx
import { useState } from 'react';
import { motion } from 'framer-motion';

export function EtherealTabs({ tabs }) {
  const [active, setActive] = useState(tabs[0]);
  return (
    <nav className="tab-nav">
      {tabs.map((tab) => (
        <button key={tab} onClick={() => setActive(tab)} style={{ position: 'relative' }}>
          {tab}
          {active === tab && (
            <motion.div
              layoutId="active-underline"
              className="underline-glow"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
        </button>
      ))}
    </nav>
  );
}
```
