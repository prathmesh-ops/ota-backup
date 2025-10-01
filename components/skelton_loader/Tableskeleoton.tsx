import { cn } from "@/lib/utils";

interface TableSkeletonProps {
  rowCount?: number;
  className?: string;
}

const TableSkeleton = ({ rowCount = 10, className }: TableSkeletonProps) => {
  return (
    <div className={cn("animate-pulse w-full", className)}>
      {/* Header */}
      <div className="grid grid-cols-6 gap-4 py-3 px-4 border-b">
        <div className="h-6 bg-gray-200 rounded col-span-1" />
        <div className="h-6 bg-gray-200 rounded col-span-1" />
        <div className="h-6 bg-gray-200 rounded col-span-1" />
        <div className="h-6 bg-gray-200 rounded col-span-1" />
        <div className="h-6 bg-gray-200 rounded col-span-1" />
        <div className="h-6 bg-gray-200 rounded col-span-1" />
      </div>

      {/* Rows */}
      {Array.from({ length: rowCount }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-6 gap-4 py-4 px-4 border-b hover:bg-gray-50/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gray-200 rounded-full" />
            <div className="h-4 bg-gray-200 rounded w-24" />
          </div>
          <div className="h-4 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-4 bg-gray-200 rounded w-32" />
          <div className="h-4 bg-gray-200 rounded w-32" />
          <div className="flex justify-end">
            <div className="h-8 w-8 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default TableSkeleton;