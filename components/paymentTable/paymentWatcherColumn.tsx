import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
export type Transaction = {
  id: string;
  title: string;
  type: "Channel Membership" | "Exclusive Video" | "Product";
  price: number;
  timestamp: string;
};
export const paymentWatcherColumn: ColumnDef<Transaction>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="font-medium text-[13px]">{row.getValue("title")}</div>
    ),
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      return (
        <Badge
          variant="secondary"
          className={`${
            type === "Channel Membership"
              ? "bg-blue-100 text-blue-800"
              : type === "Exclusive Video"
              ? "bg-green-100 text-green-800"
              : "bg-purple-100 text-purple-800"
          } rounded-2xl`}
        >
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("price"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
      return <div className="font-medium text-[13px]">{formatted}</div>;
    },
  },
  {
    accessorKey: "timestamp",
    header: "Time Stamp",
    cell: ({ row }) => {
      const date = new Date(row.getValue("timestamp"));
      return (
        <div className="text-[13px] font-[550]">
          {date.toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      );
    },
  },
  {
    id: "invoice",
    header: "Invoice",
    cell: () => (
      <Button variant="ghost" size="icon">
        <Download className="h-4 w-4 text-red-600" />
      </Button>
    ),
  },
];