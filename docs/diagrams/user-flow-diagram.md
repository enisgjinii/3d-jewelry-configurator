# User Flow Diagram

```mermaid
flowchart TD
    Start([User Opens App]) --> Home[Landing Page]
    Home --> |Click Configure| Config[Configurator Page]
    
    Config --> SelectView{Choose View Mode}
    SelectView --> |2D| View2D[2D Preview Mode]
    SelectView --> |3D| View3D[3D Preview Mode]
    
    View2D --> SelectSize[Select Wrist Size]
    View3D --> SelectSize
    
    SelectSize --> |Choose S/M/L/XL| SizeSelected[Size Confirmed]
    SizeSelected --> Unlock[Unlock Charm Selection]
    
    Unlock --> TabChoice{Select Tab}
    TabChoice --> |Charms| BrowseCharms[Browse Charms]
    TabChoice --> |Beads| BrowseBeads[Browse Beads]
    
    BrowseCharms --> Filter[Filter by Category]
    BrowseBeads --> Filter
    
    Filter --> Sort[Sort by Price/Name]
    Sort --> SelectItem{Add/Remove Items}
    
    SelectItem --> |Add| AddCharm[Add to Bracelet]
    SelectItem --> |Remove| RemoveCharm[Remove from Bracelet]
    
    AddCharm --> CheckFull{Bracelet Full?}
    RemoveCharm --> CheckFull
    
    CheckFull --> |No| SelectItem
    CheckFull --> |Yes| Complete[Bracelet Complete]
    
    Complete --> Preview{Preview Bracelet}
    Preview --> |Rotate/Zoom| Interact3D[Interact with 3D Model]
    Preview --> |Reorder| DragDrop[Drag & Drop Charms]
    
    Interact3D --> Preview
    DragDrop --> Preview
    
    Preview --> |Satisfied| Checkout[Add to Cart]
    Preview --> |Not Satisfied| SelectItem
    
    Checkout --> |Redirect| Shopify[Shopify Checkout]
    Shopify --> Payment[Process Payment]
    Payment --> Success([Order Complete])
    
    style Start fill:#e1f5fe
    style Success fill:#c8e6c9
    style Checkout fill:#fff3e0
    style Complete fill:#f3e5f5
```

## Description

This diagram illustrates the complete user journey through the 3D Jewelry Configurator:

1. **Entry Point**: User lands on the home page and navigates to configurator
2. **View Selection**: Choose between 2D static view or interactive 3D view
3. **Size Selection**: Must select wrist size before adding items (unlocks selection)
4. **Product Browsing**: Filter and sort charms/beads by category and price
5. **Item Management**: Add or remove items until bracelet is full
6. **Preview & Interaction**: Rotate, zoom, and reorder items on the bracelet
7. **Checkout Flow**: Seamless handoff to Shopify for payment processing
