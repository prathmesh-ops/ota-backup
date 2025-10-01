import BlogList from "@/components/common/blog/blogList";
import React, { useEffect, useState } from "react";

const Index = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return (
    <div>
      <BlogList />
      
    </div>
  );
};

export default Index;
