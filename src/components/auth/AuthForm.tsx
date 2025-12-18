'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Shield, Key } from 'lucide-react';
import Button from '@/components/ui/Button';

// Form schemas - moved outside component for better type inference
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(50, 'First name is too long'),
  last_name: z.string().min(1, 'Last name is required').max(50, 'Last name is too long'),
  email: z.string().email('Please enter a valid email address'),
  phone_number: z.string()
    .min(10, 'Phone number must be at least 10 digits')
    .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  password2: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.password2, {
  message: "Passwords don't match",
  path: ["password2"],
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;

// Common props interface
interface AuthFormProps {
  loading?: boolean;
  isAdmin?: boolean;
}

// Login Form Component
interface LoginFormProps extends AuthFormProps {
  onSubmit: (data: LoginFormData) => Promise<void>;
}

export function LoginForm({ onSubmit, loading = false, isAdmin = false }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleFormSubmit = async (data: LoginFormData) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Admin Badge */}
      {isAdmin && (
        <div className="flex justify-center mb-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
            <Key className="h-4 w-4" />
            <span className="text-xs font-bold tracking-wide">ADMIN ACCESS</span>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
          Email Address *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="admin@example.com"
            disabled={loading}
          />
        </div>
        {errors.email && (
          <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
          Password *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            {...register('password')}
            className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="••••••••"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
            disabled={loading}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5 text-gray-500" />
            ) : (
              <Eye className="h-5 w-5 text-gray-500" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
        )}
      </div>

      <div className="flex items-center justify-end">
        <a
          href="/forgot-password"
          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
        >
          Forgot your password?
        </a>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300"
        loading={loading}
        loadingText="Authenticating..."
      >
        {isAdmin ? 'Sign In to Dashboard' : 'Sign In'}
      </Button>
    </form>
  );
}

// Register Form Component
interface RegisterFormProps extends AuthFormProps {
  onSubmit: (data: RegisterFormData) => Promise<void>;
}

export function RegisterForm({ onSubmit, loading = false, isAdmin = false }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone_number: '',
      password: '',
      password2: '',
    },
  });

  const handleFormSubmit = async (data: RegisterFormData) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Admin Badge */}
      {isAdmin && (
        <div className="flex justify-center mb-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
            <Shield className="h-4 w-4" />
            <span className="text-xs font-bold tracking-wide">ADMIN REGISTRATION</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="first_name" className="block text-sm font-medium text-gray-900 mb-2">
            First Name *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="first_name"
              type="text"
              {...register('first_name')}
              className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
              placeholder="John"
              disabled={loading}
            />
          </div>
          {errors.first_name && (
            <p className="mt-2 text-sm text-red-600">{errors.first_name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="last_name" className="block text-sm font-medium text-gray-900 mb-2">
            Last Name *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="last_name"
              type="text"
              {...register('last_name')}
              className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
              placeholder="Doe"
              disabled={loading}
            />
          </div>
          {errors.last_name && (
            <p className="mt-2 text-sm text-red-600">{errors.last_name.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="phone_number" className="block text-sm font-medium text-gray-900 mb-2">
          Phone Number *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Phone className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="phone_number"
            type="tel"
            {...register('phone_number')}
            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="+251 912 345 678"
            disabled={loading}
          />
        </div>
        {errors.phone_number && (
          <p className="mt-2 text-sm text-red-600">{errors.phone_number.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
          Email Address *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="admin@example.com"
            disabled={loading}
          />
        </div>
        {errors.email && (
          <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
          Password *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            {...register('password')}
            className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="••••••••"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
            disabled={loading}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5 text-gray-500" />
            ) : (
              <Eye className="h-5 w-5 text-gray-500" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
        )}
        <p className="mt-2 text-xs text-gray-500 font-medium">
          Must be at least 8 characters with uppercase, lowercase, and number
        </p>
      </div>

      <div>
        <label htmlFor="password2" className="block text-sm font-medium text-gray-900 mb-2">
          Confirm Password *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password2"
            type={showConfirmPassword ? 'text' : 'password'}
            {...register('password2')}
            className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            placeholder="••••••••"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
            disabled={loading}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-5 w-5 text-gray-500" />
            ) : (
              <Eye className="h-5 w-5 text-gray-500" />
            )}
          </button>
        </div>
        {errors.password2 && (
          <p className="mt-2 text-sm text-red-600">{errors.password2.message}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300"
        loading={loading}
        loadingText="Creating Account..."
      >
        {isAdmin ? 'Create Admin Account' : 'Create Account'}
      </Button>

      <div className="mt-6">
        <p className="text-xs text-gray-600 text-center">
          By creating an account, you agree to our{' '}
          <a href="/terms" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
            Privacy Policy
          </a>
        </p>
      </div>
    </form>
  );
}

// Combined AuthForm (if you still need it)
interface AuthFormPropsCombined {
  type: 'login' | 'register';
  onSubmit: (data: LoginFormData | RegisterFormData) => Promise<void>;
  loading?: boolean;
  isAdmin?: boolean;
}

export default function AuthForm({ type, onSubmit, loading = false, isAdmin = false }: AuthFormPropsCombined) {
  if (type === 'login') {
    return <LoginForm onSubmit={onSubmit as (data: LoginFormData) => Promise<void>} loading={loading} isAdmin={isAdmin} />;
  }
  
  return <RegisterForm onSubmit={onSubmit as (data: RegisterFormData) => Promise<void>} loading={loading} isAdmin={isAdmin} />;
}




























// 'use client';

// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import * as z from 'zod';
// import { Eye, EyeOff, Mail, Lock, User, Phone, Shield, Key } from 'lucide-react';
// import Button from '@/components/ui/Button';

// // Form schemas
// export const loginSchema = z.object({
//   email: z.string().email('Please enter a valid email address'),
//   password: z.string().min(1, 'Password is required'),
// });

// export const registerSchema = z.object({
//   first_name: z.string().min(1, 'First name is required').max(50, 'First name is too long'),
//   last_name: z.string().min(1, 'Last name is required').max(50, 'Last name is too long'),
//   email: z.string().email('Please enter a valid email address'),
//   phone_number: z.string()
//     .min(10, 'Phone number must be at least 10 digits')
//     .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
//   password: z.string()
//     .min(8, 'Password must be at least 8 characters')
//     .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
//     .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
//     .regex(/[0-9]/, 'Password must contain at least one number'),
//   password2: z.string().min(1, 'Please confirm your password'),
// }).refine((data) => data.password === data.password2, {
//   message: "Passwords don't match",
//   path: ["password2"],
// });

// // Type definitions for form data
// export type LoginFormData = z.infer<typeof loginSchema>;
// export type RegisterFormData = z.infer<typeof registerSchema>;

// // Union type for all possible form data
// type FormDataUnion = LoginFormData | RegisterFormData;

// // Type guard functions
// function isLoginData(data: FormDataUnion): data is LoginFormData {
//   return 'email' in data && 'password' in data && !('first_name' in data);
// }

// function isRegisterData(data: FormDataUnion): data is RegisterFormData {
//   return 'first_name' in data && 'last_name' in data && 'phone_number' in data && 'password2' in data;
// }

// interface AuthFormProps {
//   type: 'login' | 'register';
//   onSubmit: (data: LoginFormData | RegisterFormData) => Promise<void>;
//   loading?: boolean;
//   isAdmin?: boolean;
// }

// export default function AuthForm({ type, onSubmit, loading = false, isAdmin = false }: AuthFormProps) {
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const schema = type === 'login' ? loginSchema : registerSchema;
  
//   // Use appropriate type based on form type
//   type FormData = typeof type extends 'login' ? LoginFormData : RegisterFormData;

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<FormData>({
//     resolver: zodResolver(schema),
//     defaultValues: type === 'register' ? {
//       first_name: '',
//       last_name: '',
//       email: '',
//       phone_number: '',
//       password: '',
//       password2: '',
//     } : {
//       email: '',
//       password: '',
//     } as FormData,
//   });

//   const handleFormSubmit = async (data: FormData) => {
//     await onSubmit(data);
//   };

//   return (
//     <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
//       {/* Admin Badge */}
//       {isAdmin && (
//         <div className="flex justify-center mb-2">
//           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
//             {type === 'login' ? (
//               <Key className="h-4 w-4" />
//             ) : (
//               <Shield className="h-4 w-4" />
//             )}
//             <span className="text-xs font-bold tracking-wide">
//               {type === 'login' ? 'ADMIN ACCESS' : 'ADMIN REGISTRATION'}
//             </span>
//           </div>
//         </div>
//       )}

//       {type === 'register' && (
//         <>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <div>
//               <label htmlFor="first_name" className="block text-sm font-medium text-gray-900 mb-2">
//                 First Name *
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="first_name"
//                   type="text"
//                   {...register('first_name' as never)}
//                   className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                   placeholder="John"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.first_name && (
//                 <p className="mt-2 text-sm text-red-600">{errors.first_name.message?.toString()}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="last_name" className="block text-sm font-medium text-gray-900 mb-2">
//                 Last Name *
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="last_name"
//                   type="text"
//                   {...register('last_name' as never)}
//                   className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                   placeholder="Doe"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.last_name && (
//                 <p className="mt-2 text-sm text-red-600">{errors.last_name.message?.toString()}</p>
//               )}
//             </div>
//           </div>

//           <div>
//             <label htmlFor="phone_number" className="block text-sm font-medium text-gray-900 mb-2">
//               Phone Number *
//             </label>
//             <div className="relative">
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <Phone className="h-5 w-5 text-gray-400" />
//               </div>
//               <input
//                 id="phone_number"
//                 type="tel"
//                 {...register('phone_number' as never)}
//                 className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                 placeholder="+251 912 345 678"
//                 disabled={loading}
//               />
//             </div>
//             {errors.phone_number && (
//               <p className="mt-2 text-sm text-red-600">{errors.phone_number.message?.toString()}</p>
//             )}
//           </div>
//         </>
//       )}

//       <div>
//         <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
//           Email Address *
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Mail className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="email"
//             type="email"
//             {...register('email')}
//             className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//             placeholder="admin@example.com"
//             disabled={loading}
//           />
//         </div>
//         {errors.email && (
//           <p className="mt-2 text-sm text-red-600">{errors.email.message?.toString()}</p>
//         )}
//       </div>

//       <div>
//         <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
//           Password *
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Lock className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="password"
//             type={showPassword ? 'text' : 'password'}
//             {...register('password')}
//             className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//             placeholder="••••••••"
//             disabled={loading}
//           />
//           <button
//             type="button"
//             onClick={() => setShowPassword(!showPassword)}
//             className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
//             disabled={loading}
//           >
//             {showPassword ? (
//               <EyeOff className="h-5 w-5 text-gray-500" />
//             ) : (
//               <Eye className="h-5 w-5 text-gray-500" />
//             )}
//           </button>
//         </div>
//         {errors.password && (
//           <p className="mt-2 text-sm text-red-600">{errors.password.message?.toString()}</p>
//         )}
//         {type === 'register' && (
//           <p className="mt-2 text-xs text-gray-500 font-medium">
//             Must be at least 8 characters with uppercase, lowercase, and number
//           </p>
//         )}
//       </div>

//       {type === 'register' && (
//         <div>
//           <label htmlFor="password2" className="block text-sm font-medium text-gray-900 mb-2">
//             Confirm Password *
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <Lock className="h-5 w-5 text-gray-400" />
//             </div>
//             <input
//               id="password2"
//               type={showConfirmPassword ? 'text' : 'password'}
//               {...register('password2' as never)}
//               className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//               placeholder="••••••••"
//               disabled={loading}
//             />
//             <button
//               type="button"
//               onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//               className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
//               disabled={loading}
//             >
//               {showConfirmPassword ? (
//                 <EyeOff className="h-5 w-5 text-gray-500" />
//               ) : (
//                 <Eye className="h-5 w-5 text-gray-500" />
//               )}
//             </button>
//           </div>
//           {errors.password2 && (
//             <p className="mt-2 text-sm text-red-600">{errors.password2.message?.toString()}</p>
//           )}
//         </div>
//       )}

//       {type === 'login' && (
//         <div className="flex items-center justify-end">
//           <a
//             href="/forgot-password"
//             className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
//           >
//             Forgot your password?
//           </a>
//         </div>
//       )}

//       <Button
//         type="submit"
//         variant="primary"
//         size="lg"
//         className="w-full py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300"
//         loading={loading}
//         loadingText={type === 'login' ? 'Authenticating...' : 'Creating Account...'}
//       >
//         {type === 'login' ? (isAdmin ? 'Sign In to Dashboard' : 'Sign In') : (isAdmin ? 'Create Admin Account' : 'Create Account')}
//       </Button>

//       {type === 'register' && (
//         <div className="mt-6">
//           <p className="text-xs text-gray-600 text-center">
//             By creating an account, you agree to our{' '}
//             <a href="/terms" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
//               Terms of Service
//             </a>{' '}
//             and{' '}
//             <a href="/privacy" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
//               Privacy Policy
//             </a>
//           </p>
//         </div>
//       )}
//     </form>
//   );
// }






























// 'use client';

// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import * as z from 'zod';
// import { Eye, EyeOff, Mail, Lock, User, Phone, Shield, Key } from 'lucide-react';
// import Button from '@/components/ui/Button';

// // Form schemas
// export const loginSchema = z.object({
//   email: z.string().email('Please enter a valid email address'),
//   password: z.string().min(1, 'Password is required'),
// });

// export const registerSchema = z.object({
//   first_name: z.string().min(1, 'First name is required').max(50, 'First name is too long'),
//   last_name: z.string().min(1, 'Last name is required').max(50, 'Last name is too long'),
//   email: z.string().email('Please enter a valid email address'),
//   phone_number: z.string()
//     .min(10, 'Phone number must be at least 10 digits')
//     .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
//   password: z.string()
//     .min(8, 'Password must be at least 8 characters')
//     .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
//     .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
//     .regex(/[0-9]/, 'Password must contain at least one number'),
//   password2: z.string().min(1, 'Please confirm your password'),
// }).refine((data) => data.password === data.password2, {
//   message: "Passwords don't match",
//   path: ["password2"],
// });

// interface AuthFormProps {
//   type: 'login' | 'register';
//   onSubmit: (data: any) => Promise<void>;
//   loading?: boolean;
//   isAdmin?: boolean;
// }

// export default function AuthForm({ type, onSubmit, loading = false, isAdmin = false }: AuthFormProps) {
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const schema = type === 'login' ? loginSchema : registerSchema;
//   type FormData = z.infer<typeof schema>;

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<FormData>({
//     resolver: zodResolver(schema),
//     defaultValues: type === 'register' ? {
//       first_name: '',
//       last_name: '',
//       email: '',
//       phone_number: '',
//       password: '',
//       password2: '',
//     } : {
//       email: '',
//       password: '',
//     },
//   });

//   const handleFormSubmit = async (data: FormData) => {
//     await onSubmit(data);
//   };

//   return (
//     <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
//       {/* Admin Badge */}
//       {isAdmin && (
//         <div className="flex justify-center mb-2">
//           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
//             {type === 'login' ? (
//               <Key className="h-4 w-4" />
//             ) : (
//               <Shield className="h-4 w-4" />
//             )}
//             <span className="text-xs font-bold tracking-wide">
//               {type === 'login' ? 'ADMIN ACCESS' : 'ADMIN REGISTRATION'}
//             </span>
//           </div>
//         </div>
//       )}

//       {type === 'register' && (
//         <>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <div>
//               <label htmlFor="first_name" className="block text-sm font-medium text-gray-900 mb-2">
//                 First Name *
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="first_name"
//                   type="text"
//                   {...register('first_name')}
//                   className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                   placeholder="John"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.first_name && (
//                 <p className="mt-2 text-sm text-red-600">{errors.first_name.message}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="last_name" className="block text-sm font-medium text-gray-900 mb-2">
//                 Last Name *
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="last_name"
//                   type="text"
//                   {...register('last_name')}
//                   className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                   placeholder="Doe"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.last_name && (
//                 <p className="mt-2 text-sm text-red-600">{errors.last_name.message}</p>
//               )}
//             </div>
//           </div>

//           <div>
//             <label htmlFor="phone_number" className="block text-sm font-medium text-gray-900 mb-2">
//               Phone Number *
//             </label>
//             <div className="relative">
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <Phone className="h-5 w-5 text-gray-400" />
//               </div>
//               <input
//                 id="phone_number"
//                 type="tel"
//                 {...register('phone_number')}
//                 className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//                 placeholder="+251 912 345 678"
//                 disabled={loading}
//               />
//             </div>
//             {errors.phone_number && (
//               <p className="mt-2 text-sm text-red-600">{errors.phone_number.message}</p>
//             )}
//           </div>
//         </>
//       )}

//       <div>
//         <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
//           Email Address *
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Mail className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="email"
//             type="email"
//             {...register('email')}
//             className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//             placeholder="admin@example.com"
//             disabled={loading}
//           />
//         </div>
//         {errors.email && (
//           <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
//         )}
//       </div>

//       <div>
//         <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
//           Password *
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Lock className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="password"
//             type={showPassword ? 'text' : 'password'}
//             {...register('password')}
//             className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//             placeholder="••••••••"
//             disabled={loading}
//           />
//           <button
//             type="button"
//             onClick={() => setShowPassword(!showPassword)}
//             className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
//             disabled={loading}
//           >
//             {showPassword ? (
//               <EyeOff className="h-5 w-5 text-gray-500" />
//             ) : (
//               <Eye className="h-5 w-5 text-gray-500" />
//             )}
//           </button>
//         </div>
//         {errors.password && (
//           <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
//         )}
//         {type === 'register' && (
//           <p className="mt-2 text-xs text-gray-500 font-medium">
//             Must be at least 8 characters with uppercase, lowercase, and number
//           </p>
//         )}
//       </div>

//       {type === 'register' && (
//         <div>
//           <label htmlFor="password2" className="block text-sm font-medium text-gray-900 mb-2">
//             Confirm Password *
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <Lock className="h-5 w-5 text-gray-400" />
//             </div>
//             <input
//               id="password2"
//               type={showConfirmPassword ? 'text' : 'password'}
//               {...register('password2')}
//               className="pl-10 pr-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
//               placeholder="••••••••"
//               disabled={loading}
//             />
//             <button
//               type="button"
//               onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//               className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors"
//               disabled={loading}
//             >
//               {showConfirmPassword ? (
//                 <EyeOff className="h-5 w-5 text-gray-500" />
//               ) : (
//                 <Eye className="h-5 w-5 text-gray-500" />
//               )}
//             </button>
//           </div>
//           {errors.password2 && (
//             <p className="mt-2 text-sm text-red-600">{errors.password2.message}</p>
//           )}
//         </div>
//       )}

//       {type === 'login' && (
//         <div className="flex items-center justify-end">
//           <a
//             href="/forgot-password"
//             className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
//           >
//             Forgot your password?
//           </a>
//         </div>
//       )}

//       <Button
//         type="submit"
//         variant="primary"
//         size="lg"
//         className="w-full py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300"
//         loading={loading}
//         loadingText={type === 'login' ? 'Authenticating...' : 'Creating Account...'}
//       >
//         {type === 'login' ? (isAdmin ? 'Sign In to Dashboard' : 'Sign In') : (isAdmin ? 'Create Admin Account' : 'Create Account')}
//       </Button>

//       {type === 'register' && (
//         <div className="mt-6">
//           <p className="text-xs text-gray-600 text-center">
//             By creating an account, you agree to our{' '}
//             <a href="/terms" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
//               Terms of Service
//             </a>{' '}
//             and{' '}
//             <a href="/privacy" className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
//               Privacy Policy
//             </a>
//           </p>
//         </div>
//       )}
//     </form>
//   );
// }






























// 'use client';

// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import * as z from 'zod';
// import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
// import Button from '@/components/ui/Button';

// // Form schemas
// export const loginSchema = z.object({
//   email: z.string().email('Please enter a valid email address'),
//   password: z.string().min(1, 'Password is required'),
// });

// export const registerSchema = z.object({
//   first_name: z.string().min(1, 'First name is required').max(50, 'First name is too long'),
//   last_name: z.string().min(1, 'Last name is required').max(50, 'Last name is too long'),
//   email: z.string().email('Please enter a valid email address'),
//   phone_number: z.string()
//     .min(10, 'Phone number must be at least 10 digits')
//     .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
//   password: z.string()
//     .min(8, 'Password must be at least 8 characters')
//     .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
//     .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
//     .regex(/[0-9]/, 'Password must contain at least one number'),
//   password2: z.string().min(1, 'Please confirm your password'),
// }).refine((data) => data.password === data.password2, {
//   message: "Passwords don't match",
//   path: ["password2"],
// });

// interface AuthFormProps {
//   type: 'login' | 'register';
//   onSubmit: (data: any) => Promise<void>;
//   loading?: boolean;
// }

// export default function AuthForm({ type, onSubmit, loading = false }: AuthFormProps) {
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const schema = type === 'login' ? loginSchema : registerSchema;
//   type FormData = z.infer<typeof schema>;

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<FormData>({
//     resolver: zodResolver(schema),
//     defaultValues: type === 'register' ? {
//       first_name: '',
//       last_name: '',
//       email: '',
//       phone_number: '',
//       password: '',
//       password2: '',
//     } : {
//       email: '',
//       password: '',
//     },
//   });

//   const handleFormSubmit = async (data: FormData) => {
//     await onSubmit(data);
//   };

//   return (
//     <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
//       {type === 'register' && (
//         <>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <div>
//               <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
//                 First Name
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="first_name"
//                   type="text"
//                   {...register('first_name')}
//                   className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//                   placeholder="John"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.first_name && (
//                 <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
//                 Last Name
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="last_name"
//                   type="text"
//                   {...register('last_name')}
//                   className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//                   placeholder="Doe"
//                   disabled={loading}
//                 />
//               </div>
//               {errors.last_name && (
//                 <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>
//               )}
//             </div>
//           </div>

//           <div>
//             <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-1">
//               Phone Number
//             </label>
//             <div className="relative">
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <Phone className="h-5 w-5 text-gray-400" />
//               </div>
//               <input
//                 id="phone_number"
//                 type="tel"
//                 {...register('phone_number')}
//                 className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//                 placeholder="+1234567890"
//                 disabled={loading}
//               />
//             </div>
//             {errors.phone_number && (
//               <p className="mt-1 text-sm text-red-600">{errors.phone_number.message}</p>
//             )}
//           </div>
//         </>
//       )}

//       <div>
//         <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
//           Email Address
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Mail className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="email"
//             type="email"
//             {...register('email')}
//             className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//             placeholder="you@example.com"
//             disabled={loading}
//           />
//         </div>
//         {errors.email && (
//           <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
//         )}
//       </div>

//       <div>
//         <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
//           Password
//         </label>
//         <div className="relative">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Lock className="h-5 w-5 text-gray-400" />
//           </div>
//           <input
//             id="password"
//             type={showPassword ? 'text' : 'password'}
//             {...register('password')}
//             className="pl-10 pr-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//             placeholder="••••••••"
//             disabled={loading}
//           />
//           <button
//             type="button"
//             onClick={() => setShowPassword(!showPassword)}
//             className="absolute inset-y-0 right-0 pr-3 flex items-center"
//             disabled={loading}
//           >
//             {showPassword ? (
//               <EyeOff className="h-5 w-5 text-gray-400" />
//             ) : (
//               <Eye className="h-5 w-5 text-gray-400" />
//             )}
//           </button>
//         </div>
//         {errors.password && (
//           <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
//         )}
//         {type === 'register' && (
//           <p className="mt-1 text-xs text-gray-500">
//             Must be at least 8 characters with uppercase, lowercase, and number
//           </p>
//         )}
//       </div>

//       {type === 'register' && (
//         <div>
//           <label htmlFor="password2" className="block text-sm font-medium text-gray-700 mb-1">
//             Confirm Password
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <Lock className="h-5 w-5 text-gray-400" />
//             </div>
//             <input
//               id="password2"
//               type={showConfirmPassword ? 'text' : 'password'}
//               {...register('password2')}
//               className="pl-10 pr-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-2 outline-none transition-colors"
//               placeholder="••••••••"
//               disabled={loading}
//             />
//             <button
//               type="button"
//               onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//               className="absolute inset-y-0 right-0 pr-3 flex items-center"
//               disabled={loading}
//             >
//               {showConfirmPassword ? (
//                 <EyeOff className="h-5 w-5 text-gray-400" />
//               ) : (
//                 <Eye className="h-5 w-5 text-gray-400" />
//               )}
//             </button>
//           </div>
//           {errors.password2 && (
//             <p className="mt-1 text-sm text-red-600">{errors.password2.message}</p>
//           )}
//         </div>
//       )}

//       <Button
//         type="submit"
//         variant="primary"
//         size="lg"
//         className="w-full"
//         loading={loading}
//       >
//         {type === 'login' ? 'Sign In' : 'Create Account'}
//       </Button>
//     </form>
//   );
// }