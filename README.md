# Restrict To Horizontal Overlap Modifier (dnd-kit)

A custom modifier for `@dnd-kit/core` that restricts horizontal movement to prevent overlapping and constrains items within their parent container (layer).

## Features

- **Restrict Horizontal Overlap**: Prevents items from overlapping horizontally.
- **Restrict to Container Bounds**: Constrains movement within the horizontal edges of the parent droppable element.
- **Dynamic Snapping**: If an item would overlap another, it snaps to the nearest available horizontal space.

## Usage

Integrating the modifier requires the collection of all items to calculate collision zones.

```tsx
import { useMemo } from 'react';
import { DndContext } from '@dnd-kit/core';
import { createRestrictToHorizontalOverlapModifier } from './restrictToNoOverlap';

function App() {
  const [items, setItems] = useState([...]);

  // Use the creator function to generate a memoized modifier
  const restrictToHorizontalOverlapModifier = useMemo(
    () => createRestrictToHorizontalOverlapModifier(items),
    [items]
  );

  return (
    <DndContext modifiers={[restrictToHorizontalOverlapModifier]}>
      {/* Your Sortable/Draggable logic */}
    </DndContext>
  );
}
```

## Options

`createRestrictToHorizontalOverlapModifier(items, options?)`

| Option           | Type                         | Default                | Description                                    |
| :--------------- | :--------------------------- | :--------------------- | :--------------------------------------------- |
| `isLayerId`      | `(id) => boolean`            | `startsWith('layer-')` | Identifies if a container is a "layer".        |
| `getItemLayerId` | `(item) => string \| number` | `item.layerId`         | Extracts the layer ID from an individual item. |

## Examples

A complete, minimal implementation can be found in [example.tsx](example.tsx). This example demonstrates how to manage item state and apply the `restrictToHorizontalOverlapModifier` to a multi-layer setup.

## AI Usage

This code was mostly all generated using Github Copilot and Gemini 3 Flash, with some human help to clean up the implementation :)
