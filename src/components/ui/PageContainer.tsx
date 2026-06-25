import React from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'md' | 'lg' | 'full';
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  className = '',
  size = 'lg',
}) => {
  const sizes = {
    md: 'max-w-4xl',
    lg: 'max-w-7xl',
    full: 'max-w-none',
  };

  return (
    <main className={`flex-1 px-4 py-6 md:px-8 w-full mx-auto ${sizes[size]} ${className}`}>
      {children}
    </main>
  );
};
