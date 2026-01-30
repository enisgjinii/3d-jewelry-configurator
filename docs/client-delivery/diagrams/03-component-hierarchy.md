# Component Hierarchy Diagram

## Overview

This diagram shows the React component structure and parent-child relationships.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              App.tsx                                         │
│                         (Root Component)                                     │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         React Router (BrowserRouter)                         │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
           ┌─────────────────────┼─────────────────────┐
           │                     │                     │
           ▼                     ▼                     ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│    Route: /     │   │ Route: /design  │   │ Route: /models  │
│   (Home.tsx)    │   │    or /models   │   │                 │
└────────┬────────┘   │ (Configurator)  │   │  (Redirect)     │
         │            └────────┬────────┘   └─────────────────┘
         │                     │
         ▼                     ▼
┌─────────────────┐   ┌────────────────────────────────────────────────────┐
│   Hero Section  │   │              ConfiguratorPage.tsx                   │
│                 │   │           (Main State Management)                   │
│ • Title         │   │                                                     │
│ • Description   │   │  State:                                             │
│ • CTA Button    │   │  • selectedItems[]                                  │
│   ↓             │   │  • wristSize                                        │
│  (Link to       │   │  • is3DView                                         │
│   /design)      │   │  • activeTab                                        │
│                 │   │                                                     │
└─────────────────┘   └────────────────────────┬───────────────────────────┘
                                               │
                      ┌────────────────────────┼────────────────────────────┐
                      │                        │                            │
                      ▼                        ▼                            ▼
       ┌──────────────────────┐ ┌──────────────────────┐ ┌──────────────────────┐
       │      Header.tsx      │ │    Left Column       │ │    Right Column      │
       │                      │ │   (Preview Area)     │ │  (Selection Area)    │
       │ • Logo               │ │                      │ │                      │
       │ • Currency Selector  │ │                      │ │                      │
       └──────────────────────┘ └──────────┬───────────┘ └──────────┬───────────┘
                                           │                        │
                      ┌────────────────────┼───────────┐            │
                      │                    │           │            │
                      ▼                    ▼           ▼            │
       ┌────────────────────┐  ┌─────────────┐  ┌──────────────┐    │
       │   View Toggle      │  │  Conditional │  │ WristSize    │    │
       │   (2D / 3D)        │  │    Render    │  │ Selector.tsx │    │
       │                    │  │              │  │              │    │
       │  [2D] [3D]         │  │              │  │ [XS][S][M]   │    │
       │                    │  │              │  │   [L][XL]    │    │
       └────────────────────┘  └──────┬───────┘  └──────────────┘    │
                                      │                              │
                         ┌────────────┴────────────┐                 │
                         │                         │                 │
                         ▼                         ▼                 │
          ┌─────────────────────────┐ ┌─────────────────────────┐    │
          │  BraceletPreview3D.tsx  │ │   BraceletPreview.tsx   │    │
          │     (when 3D view)      │ │     (when 2D view)      │    │
          └───────────┬─────────────┘ └───────────┬─────────────┘    │
                      │                           │                  │
       ┌──────────────┼──────────────┐            │                  │
       │              │              │            │                  │
       ▼              ▼              ▼            ▼                  │
┌───────────┐  ┌───────────┐  ┌───────────┐ ┌───────────┐            │
│  Canvas   │  │   Zoom    │  │  Auto-    │ │  Charm    │            │
│ (R3F)     │  │  Controls │  │  Rotate   │ │  Slots    │            │
│           │  │           │  │  Toggle   │ │  (Drag)   │            │
│ • Lights  │  │  [+]      │  │           │ │           │            │
│ • Camera  │  │  [-]      │  │  [🔄]     │ │ [1][2][3] │            │
│ • Scene   │  │  [↺]      │  │           │ │   ...     │            │
└─────┬─────┘  └───────────┘  └───────────┘ └───────────┘            │
      │                                                               │
      ▼                                                               │
┌─────────────────────────────┐                                       │
│      OrbitControls          │                                       │
│                             │                                       │
│ • Touch: ROTATE, DOLLY      │                                       │
│ • Mouse: Drag, Scroll       │                                       │
│ • Limits: Polar, Distance   │                                       │
└─────────────────────────────┘                                       │
      │                                                               │
      ▼                                                               │
┌─────────────────────────────┐                                       │
│     CharmModel3D.tsx        │                                       │
│     (for each charm)        │                                       │
│                             │                                       │
│ • GLTF Loader               │                                       │
│ • Position Calculation      │                                       │
│ • Material Setup            │                                       │
└─────────────────────────────┘                                       │
                                                                      │
                                                                      │
                      ┌───────────────────────────────────────────────┘
                      │
                      ▼
       ┌──────────────────────────────────────────────────────────────┐
       │                    Right Column Contents                      │
       └──────────────────────────────┬───────────────────────────────┘
                                      │
                 ┌────────────────────┼────────────────────┐
                 │                    │                    │
                 ▼                    ▼                    ▼
      ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────────┐
      │  TabSelector.tsx │ │  ProductGrid.tsx │ │  PriceSummary.tsx    │
      │                  │ │                  │ │     (Desktop)        │
      │ [Charms] [Beads] │ │                  │ │                      │
      │                  │ │                  │ │ • Item list          │
      └──────────────────┘ └────────┬─────────┘ │ • Total              │
                                    │           │ • Checkout btn       │
                                    │           └──────────────────────┘
                                    │
           ┌────────────────────────┼────────────────────────┐
           │                        │                        │
           ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│  Filter/Sort     │    │  Product Card    │    │  Product Card    │
│  Controls        │    │  (Repeating)     │    │  (Repeating)     │
│                  │    │                  │    │                  │
│ • Category       │    │ ┌──────────────┐ │    │ ┌──────────────┐ │
│ • Price          │    │ │ Charm3D      │ │    │ │ Charm3D      │ │
│ • Sort Order     │    │ │ Thumbnail    │ │    │ │ Thumbnail    │ │
│                  │    │ └──────────────┘ │    │ └──────────────┘ │
└──────────────────┘    │ • Name           │    │ • Name           │
                        │ • Price          │    │ • Price          │
                        │ • [Add/Remove]   │    │ • [Add/Remove]   │
                        └──────────────────┘    └──────────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                         MOBILE-ONLY COMPONENTS                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                      Fixed Bottom Bar                                   │ │
│  │                   (position: fixed; bottom: 0)                          │ │
│  │                                                                         │ │
│  │   ┌─────────────────────────────┐  ┌─────────────────────────────────┐ │ │
│  │   │     Total: €XX.XX           │  │       [ Add to Cart ]           │ │ │
│  │   │     X items selected        │  │                                 │ │ │
│  │   └─────────────────────────────┘  └─────────────────────────────────┘ │ │
│  │                                                                         │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

### State Container
- **ConfiguratorPage.tsx**: Manages all application state

### Preview Components
- **BraceletPreview3D.tsx**: 3D WebGL visualization
- **BraceletPreview.tsx**: 2D visual with drag-drop

### Selection Components
- **ProductGrid.tsx**: Displays available products
- **TabSelector.tsx**: Switches between Charms/Beads
- **WristSizeSelector.tsx**: Size selection

### Utility Components
- **Header.tsx**: Navigation and branding
- **PriceSummary.tsx**: Order summary and checkout
