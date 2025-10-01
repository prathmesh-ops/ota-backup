//@ts-nocheck
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getFilteredRowModel,
  FilterFn,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { Tooltip } from "react-tooltip";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onPageChange: any;
  setSearchQuery: any;
  currentPage: any;
  setVideosList: any;
  disabledRows?: any;
  getRowId?: any;
  allList: any;
  lastVideoElementRef: any;
}

function DataTable<TData, TValue>({
  columns,
  data,
  onPageChange,
  setSearchQuery,
  currentPage,
  setVideosList,
  disabledRows,
  getRowId,
  allList,
  lastVideoElementRef,
}: DataTableProps<TData, TValue>) {
  const [filtering, setFiltering] = useState("");
  const [tableData, setTableData] = useState([]);
  const router = useRouter();
  const { id } = router.query;
  // const globalFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  //   const searchValue = filterValue.toLowerCase()
  //   setVideosList(searchValue)
  // }
  useEffect(() => {
    setTableData(data);
  }, [data]);
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    initialState: {
      pagination: {
        pageSize: 1000, // Increase page size to handle more rows
      },
    },
    // getPaginationRowModel: getPaginationRowModel(),
    // getFilteredRowModel: getFilteredRowModel(),
    // state: {
    //   globalFilter: filtering,
    // },
    // onGlobalFilterChange: setFiltering,
    // globalFilterFn: globalFilterFn,
  });
  const handleRowClick = (e: React.MouseEvent, idv: string) => {
    // Check if the click originated from the actions column
    const target = e.target as HTMLElement;
    if (target.closest("[data-actions-column]")) {
      return;
    }
    router.push(`/channel/${id}/video/${idv}`);
  };

  return (
    <div>
      <div className="rounded-[8px] overflow-hidden border mx-4 mb-4">
        <Table className="rounded-[8px]">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      className="text-[#6B7280] text-xs font-medium bg-[#F9FAFB] tracking-wide uppercase"
                      key={header.id}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          {table.getRowModel().rows?.length && allList.total_count !== 0 ? (
            <TableBody className="bg-white">
              {table.getRowModel().rows?.map((row, index) => {
                const isLastElement =
                  index === table.getRowModel().rows.length - 1;
                const isErrored = row?.original?.mux_status === "errored";
                return (
                  <TableRow
                    key={row.id}
                    data-tooltip-id={isErrored ? "error-tooltip" : undefined}
                    data-state={row.getIsSelected() && "selected"}
                    aria-disabled={row?.original?.mux_status === "processing"}
                    className={
                      row?.original?.mux_status === "processing"
                        ? `cursor-default bg-slate-200 hover:bg-slate-100`
                        : isErrored
                        ? `cursor-pointer bg-red-100 hover:bg-red-200`
                        : `cursor-pointer`
                    }
                    ref={isLastElement ? lastVideoElementRef : null}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell?.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          ) : (
            <TableBody></TableBody>
          )}
        </Table>
      </div>
      <Tooltip
        id="error-tooltip"
        className="z-10 !bg-white !opacity-1 !text-red-500 !p-3 !rounded-lg !shadow-lg !border !border-gray-200"
      >
        <div className="flex flex-col items-center gap-1">
          <div className="text-sm font-medium">An error occurred.</div>
          <div className="text-sm font-medium">Please reupload the video.</div>
        </div>
      </Tooltip>
    </div>
  );
}
export default DataTable;
