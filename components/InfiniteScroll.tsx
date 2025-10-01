// import React, { useEffect, useRef, useCallback } from "react";

// interface InfiniteScrollProps {
//   loadMore: () => void;
//   hasMore: boolean;
//   loading: boolean;
//   children: React.ReactNode;
// }

// const InfiniteScroll: React.FC<InfiniteScrollProps> = ({ loadMore, hasMore, loading, children }) => {
//   const observer = useRef<IntersectionObserver | null>(null);
//   const lastElementRef = useCallback(
//     (node) => {
//       if (loading) return;
//       if (observer.current) observer.current.disconnect();
//       observer.current = new IntersectionObserver((entries) => {
//         if (entries[0].isIntersecting && hasMore) {
//           loadMore();
//         }
//       });
//       if (node) observer.current.observe(node);
//     },
//     [loading, hasMore, loadMore]
//   );

//   return (
//     <>
//       {children}
//       <div ref={lastElementRef} />
//     </>
//   );
// };

// export default InfiniteScroll;
