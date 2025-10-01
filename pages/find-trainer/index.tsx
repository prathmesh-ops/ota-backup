import React, { useEffect, useState } from 'react';
import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';
import TopCard from './topCard';
import Footer from '@/components/common/Footer';

const Index = () => {
    const [mounted, setMounted] = useState(false);
  
    useEffect(() => {
        setMounted(true);
      }, []);
    
      if (!mounted) return null;
  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <TopCard/>
      <Footer/>
    </div>
  );
};

export default Index;
