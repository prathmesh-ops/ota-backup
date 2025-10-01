import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { format } from "date-fns";

interface Plan {
  timestamp: string;
  plan: string;
  tenure: string;
  price: string;
}

interface PlanTableProps {
  plans: Plan[];
}

export function PlanTable({ plans }: PlanTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>TIME STAMP</TableHead>
            <TableHead>PLAN</TableHead>
            <TableHead>TENURE</TableHead>
            <TableHead>PRICE</TableHead>
            <TableHead>INVOICE</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.map((plan, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium">
                {format(new Date(plan.timestamp), "MMM dd, yyyy p")}
              </TableCell>
              <TableCell>{plan.plan}</TableCell>
              <TableCell>{plan.tenure}</TableCell>
              <TableCell>${plan.price}</TableCell>
              <TableCell>
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4 text-red-500" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}