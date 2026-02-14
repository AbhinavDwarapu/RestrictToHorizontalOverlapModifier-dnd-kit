import React, { useState, useMemo } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
} from "@dnd-kit/core";
import { createRestrictToHorizontalOverlapModifier } from "./RestrictToHorizontalOverlap";

const Item = ({ id, x }: { id: string; x: number }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style: React.CSSProperties = {
    position: "absolute",
    left: x,
    width: 80,
    height: 40,
    backgroundColor: "#3182ce",
    color: "white",
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transform: transform ? `translate3d(${transform.x}px, 0, 0)` : undefined,
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {id}
    </div>
  );
};

const Layer = ({ id, children }: { id: string; children: React.ReactNode }) => {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        height: 60,
        position: "relative",
        border: "1px solid #ddd",
        marginBottom: 8,
      }}
    >
      <small style={{ padding: 4, color: "#999" }}>{id}</small>
      {children}
    </div>
  );
};

export default function Example() {
  const [items, setItems] = useState([
    { id: "1", layerId: "A", coordinates: { x: 20, y: 0 } },
    { id: "2", layerId: "A", coordinates: { x: 150, y: 0 } },
  ]);

  // The modifier must be memoized as it depends on the current item positions
  const restrictToHorizontalOverlapModifier = useMemo(
    () => createRestrictToHorizontalOverlapModifier(items),
    [items],
  );

  const onDragEnd = ({ active, delta, over }: DragEndEvent) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === active.id
          ? {
              ...i,
              layerId: over?.id.toString() || i.layerId,
              coordinates: { x: i.coordinates.x + delta.x, y: 0 },
            }
          : i,
      ),
    );
  };

  return (
    <DndContext
      modifiers={[restrictToHorizontalOverlapModifier]}
      onDragEnd={onDragEnd}
    >
      {["A", "B"].map((id) => (
        <Layer key={id} id={id}>
          {items
            .filter((i) => i.layerId === id)
            .map((i) => (
              <Item key={i.id} id={i.id} x={i.coordinates.x} />
            ))}
        </Layer>
      ))}
    </DndContext>
  );
}
