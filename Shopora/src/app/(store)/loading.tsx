import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function StoreLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-56 w-full rounded-3xl" />
      <div className="mt-10">
        <Skeleton className="mb-6 h-8 w-52" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
