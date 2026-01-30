# User Flow Diagram

## Overview

This diagram illustrates the complete user journey from landing on the application to completing a purchase.

```
                                    ┌─────────────────┐
                                    │                 │
                                    │   USER OPENS    │
                                    │   APPLICATION   │
                                    │                 │
                                    └────────┬────────┘
                                             │
                                             ▼
                              ┌──────────────────────────┐
                              │                          │
                              │      LANDING PAGE        │
                              │   "Design Your Bracelet" │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                                           │  Click "Start Designing"
                                           ▼
                              ┌──────────────────────────┐
                              │                          │
                              │    CONFIGURATOR PAGE     │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │                      │                      │
                    ▼                      ▼                      ▼
        ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
        │                   │  │                   │  │                   │
        │   SELECT VIEW     │  │  SELECT WRIST    │  │   UNLOCK ITEMS    │
        │   ┌─────┬─────┐   │  │      SIZE        │  │                   │
        │   │ 2D  │ 3D  │   │  │                   │  │  "Size unlocks    │
        │   └─────┴─────┘   │  │  XS  S  M  L  XL  │  │   X positions"    │
        │                   │  │                   │  │                   │
        └───────────────────┘  └───────────────────┘  └───────────────────┘
                    │                      │                      │
                    └──────────────────────┼──────────────────────┘
                                           │
                                           ▼
                              ┌──────────────────────────┐
                              │                          │
                              │     SELECT TAB           │
                              │   ┌─────────┬─────────┐  │
                              │   │ CHARMS  │  BEADS  │  │
                              │   └─────────┴─────────┘  │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                                           ▼
                              ┌──────────────────────────┐
                              │                          │
                              │    BROWSE PRODUCTS       │
                              │   ┌─────┐  ┌─────┐      │
                              │   │     │  │     │ ...  │
                              │   └─────┘  └─────┘      │
                              │   ┌─────┐  ┌─────┐      │
                              │   │     │  │     │ ...  │
                              │   └─────┘  └─────┘      │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │                      │                      │
                    ▼                      ▼                      ▼
        ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
        │                   │  │                   │  │                   │
        │   FILTER/SORT     │  │   ADD TO          │  │   REMOVE FROM     │
        │   • By category   │  │   BRACELET        │  │   BRACELET        │
        │   • By price      │  │                   │  │                   │
        │   • By name       │  │   [+ Add]         │  │   [- Remove]      │
        │                   │  │                   │  │                   │
        └───────────────────┘  └───────────────────┘  └───────────────────┘
                                           │
                                           ▼
                              ┌──────────────────────────┐
                              │                          │
                              │   BRACELET FULL?         │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                         ┌─────────────────┼─────────────────┐
                         │ No              │                 │ Yes
                         ▼                 │                 ▼
            ┌────────────────────┐         │    ┌────────────────────┐
            │                    │         │    │                    │
            │  Continue Adding   │◀────────┘    │  PREVIEW BRACELET  │
            │  More Items        │              │                    │
            │                    │              │  ┌──────────────┐  │
            └────────────────────┘              │  │   (●)        │  │
                                                │  │  /   \       │  │
                                                │  │ ●     ●      │  │
                                                │  └──────────────┘  │
                                                │                    │
                                                └─────────┬──────────┘
                                                          │
                    ┌─────────────────────────────────────┼─────────────┐
                    │                                     │             │
                    ▼                                     ▼             ▼
        ┌───────────────────┐              ┌───────────────────┐ ┌─────────────┐
        │                   │              │                   │ │             │
        │   ROTATE VIEW     │              │   ZOOM IN/OUT     │ │ DRAG ITEMS  │
        │   (Touch/Mouse)   │              │   (Pinch/Buttons) │ │ (Reorder)   │
        │                   │              │                   │ │             │
        └───────────────────┘              └───────────────────┘ └─────────────┘
                                                          │
                                                          ▼
                              ┌──────────────────────────┐
                              │                          │
                              │   SATISFIED WITH         │
                              │   DESIGN?                │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                         ┌─────────────────┴─────────────────┐
                         │ No                                │ Yes
                         ▼                                   ▼
            ┌────────────────────┐              ┌────────────────────┐
            │                    │              │                    │
            │  Modify Selection  │              │  VIEW PRICE        │
            │  • Remove items    │              │  SUMMARY           │
            │  • Add items       │              │                    │
            │  • Reorder         │              │  Item 1: €15.00    │
            │                    │              │  Item 2: €12.00    │
            └─────────┬──────────┘              │  ────────────────  │
                      │                         │  Total:  €27.00    │
                      │                         │                    │
                      └─────────────────────────│  [Add to Cart]     │
                                                │                    │
                                                └─────────┬──────────┘
                                                          │
                                                          ▼
                              ┌──────────────────────────┐
                              │                          │
                              │   SHOPIFY CHECKOUT       │
                              │                          │
                              │   • Shipping Details     │
                              │   • Payment Info         │
                              │   • Order Confirmation   │
                              │                          │
                              └────────────┬─────────────┘
                                           │
                                           ▼
                              ┌──────────────────────────┐
                              │                          │
                              │   ✓ ORDER COMPLETE       │
                              │                          │
                              │   Thank you for your     │
                              │   purchase!              │
                              │                          │
                              └──────────────────────────┘
```

## User Journey Stages

### 1. Discovery
User lands on the homepage and sees the value proposition.

### 2. Configuration
User selects wrist size, view mode, and begins adding charms/beads.

### 3. Customization
User can filter, sort, add, remove, and reorder items.

### 4. Preview
User interacts with 3D view to visualize final product.

### 5. Checkout
User proceeds to Shopify checkout for payment.
