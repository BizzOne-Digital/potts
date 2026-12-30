import Link from "next/link";
import { SafeImage } from "@/components/common/SafeImage";
import { resolveImage } from "@/lib/uploads/shared";

interface Item {
  id: string;
  title: string;
  image: string;
  detail: string;
  price: string;
  badges: React.ReactNode;
}

export function ItemList({ items, basePath }: { items: Item[]; basePath: string }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={`${basePath}/${item.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-mist">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-mist"><SafeImage src={resolveImage(item.image)} alt="" fill sizes="56px" className="object-cover" /></span>
            <span className="min-w-0 flex-1"><span className="block font-semibold break-words text-deep">{item.title}</span><span className="block text-sm text-slate">{item.detail}</span></span>
            <span className="flex flex-col items-end gap-1.5 text-right sm:flex-row sm:items-center sm:gap-4"><span className="font-semibold whitespace-nowrap">{item.price}</span><span className="flex flex-wrap justify-end gap-1.5">{item.badges}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
