import { cn } from "@/lib/utils";

interface BlogCardSkeletonProps {
  index?: number;
}

export function BlogCardSkeleton({ index = 0 }: BlogCardSkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5  gap-8">
      {new Array(10).fill("").map((item: any) => {
        return (
          <div
          key={item}
            className={cn(
              "bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 flex flex-col h-full animate-pulse",
              "animate-fade-in"
            )}
            style={{ animationDelay: `${index * 75}ms` }}
          >
            <div className="w-full h-48 bg-gray-200" />

            <div className="p-4 flex-grow flex flex-col">
              <div className="flex items-center mb-3 mt-1">
                <div className="w-8 h-8 rounded-full bg-gray-200 mr-2" />
                <div className="h-4 bg-gray-200 rounded w-24" />
              </div>

              <div className="h-5 bg-gray-200 rounded w-full mb-2" />
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />

              <div className="h-4 bg-gray-200 rounded w-full mb-2" />
              <div className="h-4 bg-gray-200 rounded w-5/6 mb-3" />

              <div className="mt-auto">
                <div className="h-6 bg-gray-200 rounded-full w-16" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
