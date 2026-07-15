"use client";

import { Stage, Layer, Image as KonvaImage } from "react-konva";
import useImage from "use-image";

type Props = {
  image: string;
};

export default function DrawingViewer({ image }: Props) {
  const [img] = useImage(image);

  return (
    <Stage
      width={1200}
      height={700}
      style={{
        border: "1px solid #ddd",
        background: "#f5f5f5",
      }}
    >
      <Layer>
        {img && (
          <KonvaImage
            image={img}
            x={20}
            y={20}
          />
        )}
      </Layer>
    </Stage>
  );
}