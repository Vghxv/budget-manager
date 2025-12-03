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
}

const AllTheProviders: React.FC<AllTheProvidersProps> = ({ 
  children, 
  initialAuthState 
}) => {
  return (
    <BrowserRouter>
      <AuthProvider>
        {children}
      </AuthProvider>
    </BrowserRouter>
  );
};

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialAuthState?: {
    user: User | null;
    token: string | null;
  };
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
      />
    ),
    ...options,
  });
};

export * from '@testing-library/react';
export { customRender as render };

