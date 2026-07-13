// // this one is to register the organization and org manager to my db !!! 
// "use client";

// import Link from "next/link";
// import { ArrowRight, Mail, User } from "lucide-react";
// import Input from "@/components/Input";
// import PasswordInput from "@/components/OTPInput";

// export default function RegisterPage() {
//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     // Backend Integration
//     console.log("Register Submitted");
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="space-y-7"
//     >

//       <div className="space-y-2 text-center">
//         <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">
//           Create Account
//         </h1>

//         <p className="text-[15px] text-zinc-500">
//           Register to access your organization's workspace.
//         </p>
//       </div>

//       <div className="space-y-5">

//         <Input
//           label="Full Name"
//           icon={User}
//           type="text"
//           placeholder="Enter your full name"
//           required
//         />

//         <Input
//           label="Email"
//           icon={Mail}
//           type="email"
//           placeholder="Enter your email"
//           required
//         />

//         <PasswordInput
//           label="Password"
//           placeholder="Create a password"
//           required
//         />

//         <PasswordInput
//           label="Confirm Password"
//           placeholder="Confirm your password"
//           required
//         />

//       </div>

//       <button
//         type="submit"
//         className="
//           group
//           flex
//           w-full
//           items-center
//           justify-center
//           gap-2
//           rounded-2xl
//           bg-zinc-100
//           py-3.5
//           font-medium
//           text-black
//           transition-all
//           duration-300
//           hover:bg-white
//           hover:shadow-xl
//           active:scale-[0.98]
//         "
//       >
//         Create Account

//         <ArrowRight
//           size={18}
//           className="transition-transform duration-300 group-hover:translate-x-1"
//         />
//       </button>

//       <div className="flex items-center gap-4">
//         <div className="h-px flex-1 bg-white/10" />

//         <span className="text-xs uppercase tracking-[0.25em] text-zinc-600">
//           OR
//         </span>

//         <div className="h-px flex-1 bg-white/10" />
//       </div>

//       <p className="text-center text-sm text-zinc-400">
//         Already have an account?{" "}
//         <Link
//           href="/login"
//           className="font-medium text-zinc-200 transition-colors duration-300 hover:text-white"
//         >
//           Sign In
//         </Link>
//       </p>
//     </form>
//   );
// }