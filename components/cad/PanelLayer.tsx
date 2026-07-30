"use client";

import { useEffect, useRef } from "react";
import { Layer, Rect, Group, Transformer } from "react-konva";
import Konva from "konva";
import { SolarPanel } from "./types";

interface Props {
  panels: SolarPanel[];
  gapPx: number;
  panelWidthPx: number;
  panelHeightPx: number;
  gridOriginX: number;
  gridOriginY: number;
  onPanelClick?: (id: string, shiftKey: boolean) => void;
  onPanelMove?: (
    id: string,
    x: number,
    y: number
  ) => void;
  onPanelsTransformEnd?: (
    updates: {
      id: string;
      x: number;
      y: number;
      rotation: number;
    }[]
  ) => void;
}

function snapToGrid(
  value: number,
  origin: number,
  spacing: number
) {
  if (spacing <= 0) {
    return value;
  }

  const steps = Math.round((value - origin) / spacing);

  return origin + steps * spacing;
}

function isAxisAligned(rotation: number) {
  const normalized = ((rotation % 360) + 360) % 360;

  return normalized < 0.5 || normalized > 359.5;
}

export default function PanelLayer({
  panels,
  gapPx,
  panelWidthPx,
  panelHeightPx,
  gridOriginX,
  gridOriginY,
  onPanelClick,
  onPanelMove,
  onPanelsTransformEnd,
}: Props) {
  const shapeRefs = useRef<Record<string, Konva.Rect>>({});
  const transformerRef = useRef<Konva.Transformer>(null);
  const groupRef = useRef<Konva.Group>(null);
  const shiftHeldRef = useRef(false);
  const panelsRef = useRef(panels);

  panelsRef.current = panels;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        shiftHeldRef.current = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        shiftHeldRef.current = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const selectedIds = panels
      .filter((panel) => panel.selected)
      .map((panel) => panel.id);

    const nodes = selectedIds
      .map((id) => shapeRefs.current[id])
      .filter((node): node is Konva.Rect => Boolean(node));

    transformer.nodes(nodes);
    transformer.getLayer()?.batchDraw();
  }, [panels]);

  const handleTransform = () => {
    if (!shiftHeldRef.current) {
      return;
    }

    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const rounded =
      Math.round(transformer.rotation() / 15) * 15;

    transformer.rotation(rounded);
  };

  const handleTransformEnd = () => {
    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const nodes = transformer.nodes() as Konva.Rect[];

    const updates = nodes.map((node) => {
      const id = node.id();

      const rotation = node.rotation();
      const nodeX = node.x();
      const nodeY = node.y();

      node.scaleX(1);
      node.scaleY(1);

      const panel = panelsRef.current.find((p) => p.id === id);

      const width = panel ? panel.width : node.width();
      const height = panel ? panel.height : node.height();

      return {
        id,
        x: nodeX - width / 2,
        y: nodeY - height / 2,
        rotation,
      };
    });

    onPanelsTransformEnd?.(updates);
  };

  const spacingX = panelWidthPx + gapPx;
  const spacingY = panelHeightPx + gapPx;

  const selectedPanels = panels.filter((panel) => panel.selected);
  const unselectedPanels = panels.filter((panel) => !panel.selected);
  const isMultiSelect = selectedPanels.length > 1;

  const renderSingleDraggablePanel = (panel: SolarPanel) => (
    <Rect
      key={panel.id}
      id={panel.id}
      ref={(node) => {
        if (node) {
          shapeRefs.current[panel.id] = node;
        } else {
          delete shapeRefs.current[panel.id];
        }
      }}
      x={panel.x + panel.width / 2}
      y={panel.y + panel.height / 2}
      width={panel.width}
      height={panel.height}
      offsetX={panel.width / 2}
      offsetY={panel.height / 2}
      rotation={panel.rotation}
      scaleX={1}
      scaleY={1}
      draggable
      fill={
        panel.selected
          ? "rgba(34,197,94,0.35)"
          : "rgba(59,130,246,0.25)"
      }
      stroke={panel.selected ? "#16a34a" : "#2563eb"}
      strokeWidth={0.75}
      cornerRadius={2}
      onClick={(e) => {
        e.cancelBubble = true;
        onPanelClick?.(panel.id, e.evt.shiftKey);
      }}
      onDragStart={(e) => {
        e.cancelBubble = true;
      }}
      onDragMove={(e) => {
        e.cancelBubble = true;
      }}
      onDragEnd={(e) => {
        e.cancelBubble = true;

        const centerX = e.target.x();
        const centerY = e.target.y();

        const rawX = centerX - panel.width / 2;
        const rawY = centerY - panel.height / 2;

        let x = rawX;
        let y = rawY;

        if (isAxisAligned(panel.rotation)) {
          x = snapToGrid(rawX, gridOriginX, spacingX);
          y = snapToGrid(rawY, gridOriginY, spacingY);
        }

        e.target.position({
          x: x + panel.width / 2,
          y: y + panel.height / 2,
        });

        onPanelMove?.(panel.id, x, y);
      }}
    />
  );

  const renderGroupedPanel = (panel: SolarPanel) => (
    <Rect
      key={panel.id}
      id={panel.id}
      ref={(node) => {
        if (node) {
          shapeRefs.current[panel.id] = node;
        } else {
          delete shapeRefs.current[panel.id];
        }
      }}
      x={panel.x + panel.width / 2}
      y={panel.y + panel.height / 2}
      width={panel.width}
      height={panel.height}
      offsetX={panel.width / 2}
      offsetY={panel.height / 2}
      rotation={panel.rotation}
      scaleX={1}
      scaleY={1}
      fill="rgba(34,197,94,0.35)"
      stroke="#16a34a"
      strokeWidth={0.75}
      cornerRadius={2}
      onClick={(e) => {
        e.cancelBubble = true;
        onPanelClick?.(panel.id, e.evt.shiftKey);
      }}
    />
  );

  return (
    <Layer>
      {unselectedPanels.map(renderSingleDraggablePanel)}

      {!isMultiSelect && selectedPanels.map(renderSingleDraggablePanel)}

      {isMultiSelect && (
        <Group
          ref={groupRef}
          x={0}
          y={0}
          draggable
          onDragStart={(e) => {
            e.cancelBubble = true;
          }}
          onDragMove={(e) => {
            e.cancelBubble = true;
          }}
          onDragEnd={(e) => {
            e.cancelBubble = true;

            const group = groupRef.current;

            if (!group) {
              return;
            }

            const dx = group.x();
            const dy = group.y();

            group.position({ x: 0, y: 0 });

            const updates = selectedPanels.map((panel) => ({
              id: panel.id,
              x: panel.x + dx,
              y: panel.y + dy,
              rotation: panel.rotation,
            }));

            onPanelsTransformEnd?.(updates);
          }}
        >
          {selectedPanels.map(renderGroupedPanel)}
        </Group>
      )}

      <Transformer
        ref={transformerRef}
        resizeEnabled={false}
        rotateEnabled={true}
        enabledAnchors={[]}
        onTransform={handleTransform}
        onTransformEnd={handleTransformEnd}
      />
    </Layer>
  );
}