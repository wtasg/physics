# ⚛️ Interactive Physics Simulator

A comprehensive, interactive 2D physics simulation application built with **React**, **TypeScript**, and **HTML5 Canvas**. It covers 12+ classical mechanics experiments with live physics loops, adjustable parameters, and high-performance rendering.

---

## 🚀 Features

- **13 Distinct Experiments**: Ranging from simple inertia to orbital mechanics and escape velocity.
- **Adjustable Parameters**: Live sliders for mass, friction, velocity, angle, drag, and material properties.
- **Historical Trails**: Visual trails that trace the trajectory of objects over time for comparative analysis.
- **Physics Loops**: Built with high-frequency animation cycles using `requestAnimationFrame` for continuous rendering.
- **Elastic & Inelastic Collisions**: Modeled with conservation of momentum and adjustable elasticity coefficients.

---

## 🔬 Experiments List

| # | Name | Core Physics Concepts | Interactive Controls |
|---|---|---|---|
| **01** | **Inertia & Friction** | Newton's 1st Law, Sliding Friction | Push button, Coefficient of Friction slider |
| **02** | **Force & Acceleration** | Newton's 2nd Law ($F=ma$) | Continuous force applicator, Mass slider |
| **03** | **Action & Reaction** | Newton's 3rd Law, Explosions | Trigger interaction, Dual mass scaling |
| **04** | **Projectile Motion** | 2D Kinematics, Quadtratic Air Drag | Launched speed, Fire angle, Air resistance % |
| **05** | **Pendulum** | Gravitational potential to kinetic conversion | String length, angle, Damping factor |
| **06** | **Collisions** | 1D Momentum Conservation, Elasticity | dual velocity vectors, coefficient of restitution |
| **07** | **Orbital Mechanics** | Keplerian Orbitals, Inverse-square gravity | Initial tangential velocity, Center Mass |
| **08** | **Springs (SHM)** | Hooke's Law ($F = -kx$) | Spring constant ($k$), Mass, Displacement |
| **09** | **Inclined Plane** | Vector decomposition on an angled ramp | Ramp angle, Friction coefficient |
| **10** | **Buoyancy** | Archimedes' Principle, Submerged Volume | Static fluid density vs Object density |
| **11** | **Moment of Inertia** | Rotational inertia mass vs shape ratio | Solid Sphere vs Hollow Cylinder rolling race |
| **12** | **Escape Velocity** | Break-away condition from Gravity well | Planetary frame mass, Launch speed |

---

## 🛠️ Tech Stack & Architecture

- **Bundler & Building**: [Vite](https://vitejs.dev/)
- **Core Library**: [React 18+](https://reactjs.org/)
- **Styler Grid**: [Tailwind CSS](https://tailwindcss.com/)
- **Core UI Elements**: [Radix Primitives](https://www.radix-ui.com/primitives) + [Lucide Icons](https://lucide.dev/)
- **Testing Grounds**: [Vitest](https://vitest.dev/) with React Testing Library

### **Application Frame Layers Structuring**
1. **`App.tsx`**: Unified wrapper driving unified state management triggers over standard prop branches.
2. **`Sidebar.tsx`**: Modular container driving parameters payload to core layout branches.
3. **`SimulationCanvas.tsx`**: Live-drive canvas buffers feeding high-frequency cycle loops over request-animate branches.

---

## 🏃 Running Globally / Locally

### Installation
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```

### Static Builds
```bash
npm run build
```

### Publish to GitHub Pages
```bash
npm run publish
```

This builds the app with the `/physics/` base path and publishes `dist/` to the `gh-pages` branch on `origin`.

---

## 🧪 Testing

The application uses **Vitest** for component and lifecycle triggers.

To run the suite:
```bash
npm run test
```
