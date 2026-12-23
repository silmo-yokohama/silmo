// 仕様: 全体
import Image from "next/image";

export type EntryImageSource = {
  src: string;
  width: number;
  height: number;
  /** ドット絵か。角をぼかさずに広げ、縮めた写しも作らない */
  pixelated: boolean;
};

type Props = EntryImageSource & {
  /** 開いてすぐ見える所に置くか。ほかの絵は、近づいてから読む */
  eager?: boolean;
};

/** 1件を表す絵。題がすぐ隣にあるので、読み上げには出さない */
export function EntryImage({ pixelated, eager = false, ...image }: Props) {
  return (
    <Image
      {...image}
      alt=""
      sizes="(min-width: 48rem) 40rem, 100vw"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      unoptimized={pixelated}
      data-pixelated={pixelated}
      className="entry-image"
    />
  );
}
