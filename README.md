# vite-react-particle-effect

A one-page interactive landing page with a Canvas 2D particle background that reacts to mouse movement.

## Tech Stack

- [Vite](https://vitejs.dev/) — fast dev server and bundler
- [React 19](https://react.dev/) — UI component library
- [TypeScript](https://www.typescriptlang.org/) — static typing
- [Tailwind CSS v3](https://tailwindcss.com/) — utility-first styling
- Canvas 2D API — particle rendering (no Three.js)

## Getting Started

### Install

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

Output goes to `dist/`.

### Preview production build

```bash
npm run preview
```

## Project Structure

```
src/
  components/
    ParticleBackground.tsx   # Canvas particle animation
  App.tsx                    # One-page layout
  main.tsx                   # React entry point
  index.css                  # Tailwind base styles
```

## How It Works

- `ParticleBackground` renders a full-screen `<canvas>` behind the page content.
- Each particle is a small dash that drifts in a random direction.
- On mouse move, nearby particles are repelled outward and gradually drift back.
- Particle count is reduced on mobile (< 768 px) for performance.
- The canvas resizes on window resize and cleans up via `useEffect` return.
