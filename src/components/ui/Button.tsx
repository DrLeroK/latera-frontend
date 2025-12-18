import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-black text-white hover:bg-gray-900',
        secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
        outline: 'border border-gray-300 text-gray-900 hover:bg-gray-50',
        ghost: 'text-gray-900 hover:bg-gray-100',
        danger: 'bg-red-600 text-white hover:bg-red-700',
      },
      size: {
        sm: 'h-9 px-3',
        md: 'h-10 px-4',
        lg: 'h-11 px-8',
        xl: 'h-14 px-10 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  href?: string;
  loadingText?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, loadingText, children, href, ...props }, ref) => {
    if (href) {
      return (
        <a
          href={href}
          className={buttonVariants({ variant, size, className })}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading && loadingText ? loadingText : children}
        </a>
      );
    }

    return (
      <button
        className={buttonVariants({ variant, size, className })}
        ref={ref}
        disabled={loading}
        {...props}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading && loadingText ? loadingText : children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;



























// // src/components/ui/Button.tsx
// import React from 'react';
// import { cva, type VariantProps } from 'class-variance-authority';
// import { Loader2 } from 'lucide-react';

// const buttonVariants = cva(
//   'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black disabled:pointer-events-none disabled:opacity-50',
//   {
//     variants: {
//       variant: {
//         primary: 'bg-black text-white hover:bg-gray-900',
//         secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
//         outline: 'border border-gray-300 text-gray-900 hover:bg-gray-50',
//         ghost: 'text-gray-900 hover:bg-gray-100',
//         danger: 'bg-red-600 text-white hover:bg-red-700',
//       },
//       size: {
//         sm: 'h-9 px-3',
//         md: 'h-10 px-4',
//         lg: 'h-11 px-8',
//         xl: 'h-14 px-10 text-base',
//       },
//     },
//     defaultVariants: {
//       variant: 'primary',
//       size: 'md',
//     },
//   }
// );

// export interface ButtonProps
//   extends React.ButtonHTMLAttributes<HTMLButtonElement>,
//     VariantProps<typeof buttonVariants> {
//   loading?: boolean;
//   href?: string;
// }

// const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
//   ({ className, variant, size, loading, children, href, ...props }, ref) => {
//     if (href) {
//       return (
//         <a
//           href={href}
//           className={buttonVariants({ variant, size, className })}
//         >
//           {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//           {children}
//         </a>
//       );
//     }

//     return (
//       <button
//         className={buttonVariants({ variant, size, className })}
//         ref={ref}
//         disabled={loading}
//         {...props}
//       >
//         {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//         {children}
//       </button>
//     );
//   }
// );

// Button.displayName = 'Button';

// export default Button;
