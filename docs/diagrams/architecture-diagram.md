# System Architecture Diagram

```mermaid
flowchart TB
    subgraph Frontend["Frontend Application (React + Vite)"]
        subgraph Pages["Pages"]
            HP[Home Page]
            CP[Configurator Page]
            NF[404 Not Found]
        end
        
        subgraph Components["Core Components"]
            BP3D[BraceletPreview3D]
            BP2D[BraceletPreview2D]
            PG[ProductGrid]
            WS[WristSizeSelector]
            TS[TabSelector]
            PS[PriceSummary]
            CG[CharmGrid]
        end
        
        subgraph ThreeJS["3D Engine (Three.js + React Three Fiber)"]
            Canvas[Canvas Renderer]
            OrbitCtrl[OrbitControls]
            GLTF[GLTF Model Loader]
            Lights[Lighting System]
        end
        
        subgraph State["State Management"]
            Context[CurrencyContext]
            LocalState[Component State]
            Router[React Router]
        end
        
        subgraph Hooks["Custom Hooks"]
            useMobile[useIsMobile]
            useBreakpoint[useBreakpoint]
            useWindowSize[useWindowSize]
            useThumbnail[useThumbnailSize]
        end
    end
    
    subgraph External["External Services"]
        Shopify[Shopify Storefront API]
        CDN[Model CDN / Assets]
    end
    
    HP --> CP
    CP --> BP3D
    CP --> BP2D
    CP --> PG
    CP --> WS
    
    BP3D --> Canvas
    Canvas --> OrbitCtrl
    Canvas --> GLTF
    Canvas --> Lights
    
    PG --> Context
    CP --> Router
    
    Components --> Hooks
    
    CP --> Shopify
    BP3D --> CDN
```

## Description

This diagram shows the complete system architecture of the 3D Jewelry Configurator:

1. **Frontend Application**: Built with React and Vite for fast development and optimized production builds
2. **Pages**: Three main routes - Home, Configurator (with 2D/3D views), and 404
3. **Core Components**: Modular React components for the configurator interface
4. **3D Engine**: Three.js with React Three Fiber for WebGL rendering
5. **State Management**: React Context for currency, component-level state, and React Router
6. **Custom Hooks**: Responsive design hooks for mobile optimization
7. **External Services**: Shopify for checkout and CDN for 3D model assets
