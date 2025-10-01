import React from 'react';

type Props = {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  className?: string;
};

const Heading = ({ children, as = 'h1', className = '' }: Props) => {
  const baseClassNames = {
    h1: 'text-4xl font-bold mb-8 text-slate-700 font-cal',
    h2: 'text-3xl font-bold mb-4 text-slate-600 font-cal',
    h3: 'text-2xl font-bold mb-4 text-slate-600 font-cal',
    h4: 'text-xl font-bold mb-4 text-slate-600 font-cal',
    h5: 'text-lg font-bold mb-4 text-slate-600 font-cal',
    h6: 'text-base font-bold mb-4 text-slate-600 font-cal',
  };

  const Component = as;
  const combinedClassName = `${baseClassNames[as]} ${className}`.trim();

  return <Component className={combinedClassName}>{children}</Component>;
};

export default Heading;
