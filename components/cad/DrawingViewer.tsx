"use client";

import ViewerCanvas from "./ViewerCanvas";

interface Props {
  image: string;
}

export default function DrawingViewer({ image }: Props) {
  return (
    <div className="h-full w-full overflow-hidden rounded-xl bg-gray-100">
      <ViewerCanvas image={image} />
    </div>
  );
}