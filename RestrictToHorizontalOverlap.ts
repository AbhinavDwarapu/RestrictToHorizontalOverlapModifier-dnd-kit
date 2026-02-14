import type { Modifier } from "@dnd-kit/core";

/**
 * Configuration options for the horizontal overlap restriction modifier.
 */
export interface RestrictToHorizontalOverlapOptions {
  /**
   * A predicate function used to identify if a droppable container is a layer.
   * This is used to determine which layer an item is being dragged over.
   * 
   * @param id - The ID of the unique droppable container.
   * @returns `true` if the ID belongs to a layer container.
   * @default (id) => id.toString().startsWith("layer-")
   */
  isLayerId?: (id: string | number) => boolean;

  /**
   * A function to extract the layer ID from an individual item.
   * 
   * @param item - The item to extract the layer ID from.
   * @returns The layer ID associated with the item.
   * @default (item) => item.layerId
   */
  getItemLayerId?: (item: any) => string | number;
}

/**
 * Creates a dnd-kit Modifier that restricts horizontal movement to prevent 
 * items from overlapping and constrains them within the horizontal bounds 
 * of their parent layer.
 * 
 * This modifier calculates "forbidden ranges" based on the positions of other items
 * on the same layer and snaps the dragged item to the nearest available space.
 * 
 * @param items - The collection of all draggable items in the workspace.
 * @param options - Optional configuration for identifying layers and item relationships.
 * @returns A {@link Modifier} function to be used with dnd-kit's DndContext.
 */
export const createRestrictToHorizontalOverlapModifier = (
  items: any[],
  options: RestrictToHorizontalOverlapOptions = {},
): Modifier => {
  const {
    isLayerId = (id) => id.toString().startsWith("layer-"),
    getItemLayerId = (item) => item.layerId,
  } = options;

  return ({ transform, active, over, activeNodeRect }) => {
    if (!active || !activeNodeRect) return transform;

    const activeItem = items.find((item) => item.id === active.id);
    if (!activeItem) return transform;

    const itemWidth = activeNodeRect.width;

    // Determine the target layer
    const targetLayer = over?.id && isLayerId(over.id) ? over : null;
    const targetLayerId = targetLayer
      ? targetLayer.id.toString()
      : getItemLayerId(activeItem);
    const containerWidth = targetLayer?.rect?.width ?? Infinity;

    // Get other items on the target layer
    const otherItems = items.filter(
      (item) =>
        getItemLayerId(item).toString() === targetLayerId.toString() &&
        item.id !== active.id,
    );

    const projectedX = activeItem.coordinates.x + transform.x;
    let restrictedX = projectedX;

    // Forbidden ranges for the 'x' coordinate (left edge) of the active item
    const forbiddenRanges = otherItems.map((other) => ({
      start: other.coordinates.x - itemWidth,
      end: other.coordinates.x + itemWidth,
    }));

    // Add container boundaries as forbidden ranges
    // Range for going past the left edge
    forbiddenRanges.push({
      start: -Infinity,
      end: 0,
    });

    // Range for going past the right edge
    if (containerWidth !== Infinity) {
      forbiddenRanges.push({
        start: containerWidth - itemWidth,
        end: Infinity,
      });
    }

    // Sort forbidden ranges by start
    forbiddenRanges.sort((a, b) => a.start - b.start);

    // Merge overlapping forbidden ranges
    const mergedRanges: { start: number; end: number }[] = [];
    if (forbiddenRanges.length > 0) {
      let currentRange = { ...forbiddenRanges[0] };
      for (let i = 1; i < forbiddenRanges.length; i++) {
        if (forbiddenRanges[i].start < currentRange.end) {
          currentRange.end = Math.max(currentRange.end, forbiddenRanges[i].end);
        } else {
          mergedRanges.push(currentRange);
          currentRange = { ...forbiddenRanges[i] };
        }
      }
      mergedRanges.push(currentRange);
    }

    // Check if projectedX falls within any forbidden range
    for (const range of mergedRanges) {
      if (projectedX > range.start && projectedX < range.end) {
        // It's in a forbidden range. Snap to the nearest FINITE edge.
        if (range.start === -Infinity) {
          restrictedX = range.end;
        } else if (range.end === Infinity) {
          restrictedX = range.start;
        } else if (Math.abs(projectedX - range.start) <= Math.abs(projectedX - range.end)) {
          restrictedX = range.start;
        } else {
          restrictedX = range.end;
        }
        break;
      }
    }

    return {
      ...transform,
      x: restrictedX - activeItem.coordinates.x,
    };
  };
};
