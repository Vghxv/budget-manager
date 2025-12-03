import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import type { User } from '../types';

interface AllTheProvidersProps {
  children: React.ReactNode;
  initialAuthState?: {
    user: User | null;
    token: string | null;
  };
  skipRouter?: boolean;
}

const AllTheProviders: React.FC<AllTheProvidersProps> = ({ 
  children, 
  initialAuthState,
  skipRouter = false
}) => {
  const content = <AuthProvider>{children}</AuthProvider>;
  
  if (skipRouter) {
    return content;
  }
  
  return (
    <BrowserRouter>
      {content}
    </BrowserRouter>
  );
};

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialAuthState?: {
    user: User | null;
    token: string | null;
  };
  skipRouter?: boolean;
}

const customRender = (
  ui: ReactElement,
  options?: CustomRenderOptions
) => {
  return render(ui, {
    wrapper: (props) => (
      <AllTheProviders 
        {...props} 
        initialAuthState={options?.initialAuthState}
        skipRouter={options?.skipRouter}
      />
    ),
    ...options,
  });
};

export * from '@testing-library/react';
export { customRender as render };

