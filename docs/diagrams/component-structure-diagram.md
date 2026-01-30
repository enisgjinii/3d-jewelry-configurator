# Component Structure Diagram

```mermaid
flowchart TB
    subgraph App["App.tsx"]
        Router[React Router]
    end
    
    subgraph ConfiguratorPage["ConfiguratorPage.tsx"]
        direction TB
        
        subgraph LeftColumn["Left Column - Preview"]
            ViewToggle[2D/3D Toggle Buttons]
            
            subgraph Preview3D["BraceletPreview3D"]
                Canvas3D[Three.js Canvas]
                ZoomControls[Zoom In/Out/Reset]
                AutoRotate[Auto Rotate Toggle]
                BraceletRing[Bracelet Ring Model]
                CharmModels[Charm 3D Models]
            end
            
            subgraph Preview2D["BraceletPreview"]
                Ring2D[Ring Visualization]
                CharmImages[Charm Images]
                DragDrop[Drag & Drop Reorder]
            end
            
            WristSelector[WristSizeSelector]
        end
        
        subgraph RightColumn["Right Column - Selection"]
            TabSelector[TabSelector: Charms/Beads]
            
            subgraph ProductGrid["ProductGrid"]
                FilterTabs[Category Filters]
                SortButtons[Sort Options]
                ItemCards[Product Cards]
                Charm3DThumb[Charm3DThumbnail]
            end
        end
        
        subgraph BottomBar["Fixed Bottom Bar - Mobile"]
            TotalPrice[Total Price Display]
            ResetBtn[Reset Button]
            CheckoutBtn[Add to Cart Button]
        end
        
        subgraph DesktopPrice["Desktop Price Summary"]
            CollapsedView[Collapsed: Price Only]
            ExpandedView[Expanded: Full Summary]
        end
    end
    
    subgraph Contexts["React Contexts"]
        CurrencyCtx[CurrencyContext]
        Preview3DCtx[Preview3DProvider]
    end
    
    subgraph SharedUI["Shared UI Components"]
        Button[Button]
        Card[Card]
        Dialog[Dialog]
        Toast[Toast/Sonner]
    end
    
    App --> ConfiguratorPage
    ConfiguratorPage --> CurrencyCtx
    ConfiguratorPage --> Preview3DCtx
    
    Preview3D --> Canvas3D
    Preview3D --> ZoomControls
    Canvas3D --> BraceletRing
    Canvas3D --> CharmModels
    
    ProductGrid --> ItemCards
    ItemCards --> Charm3DThumb
    
    ConfiguratorPage --> SharedUI
    
    style App fill:#e3f2fd
    style ConfiguratorPage fill:#f5f5f5
    style Preview3D fill:#e8f5e9
    style Preview2D fill:#fff3e0
    style ProductGrid fill:#fce4ec
    style BottomBar fill:#e1f5fe
```

## Description

This diagram shows the component hierarchy and structure:

### Main Components

1. **ConfiguratorPage**: Main container component managing all state
   - Handles item selection, wrist size, view mode, and checkout

2. **BraceletPreview3D**: Interactive 3D visualization
   - Three.js Canvas with OrbitControls
   - Zoom controls (buttons + pinch gesture)
   - Auto-rotate functionality
   - GLTF model loading for charms

3. **BraceletPreview (2D)**: Static/drag-drop view
   - Circular bracelet visualization
   - Drag and drop reordering
   - Responsive sizing

4. **ProductGrid**: Product selection interface
   - Category filtering
   - Sort options (price, name)
   - 3D thumbnail previews
   - Add/remove controls

### Mobile-Specific Components

5. **Fixed Bottom Bar**: Mobile checkout interface
   - Sticky to bottom on mobile/tablet
   - Price display and cart button

6. **Desktop Price Summary**: Collapsible summary
   - Floating on desktop
   - Expandable with full breakdown

### Shared Infrastructure

7. **Contexts**: Currency and 3D preview state
8. **UI Components**: Shadcn/ui component library
