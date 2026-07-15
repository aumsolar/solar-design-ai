"use client";

interface Props {
  x: number;
  y: number;
}

export default function MouseCoordinates({
  x,
  y,
}: Props) {
  return (
    <div className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-2 text-sm text-white">
      X : {Math.round(x)} | Y : {Math.round(y)}
    </div>
  );
}