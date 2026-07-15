"use client";

type Props = {
  image: string;
};

export default function DrawingViewer({
  image,
}: Props) {

  return (

    <div className="rounded-xl border bg-gray-100 p-4">

      <img
        src={image}
        className="w-full rounded-lg shadow"
      />

    </div>

  );

}