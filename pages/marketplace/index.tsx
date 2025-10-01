import Image from 'next/image';
import React from 'react';
import UnderConstruction from "../../public/images/common-img/under-construction.png"

const Index = () => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'start', 
      alignItems: 'center', 
      height: '80vh', 
      fontSize: '24px', 
      fontWeight: 'bold', 
      color: '#555' 
    }} className='flex flex-col'>
      <Image src={UnderConstruction} width={600} height={200} alt='under'/>
    </div>
  );
};

export default Index;
