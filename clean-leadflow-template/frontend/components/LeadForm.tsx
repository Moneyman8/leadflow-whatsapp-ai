"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { cn } from "@/lib/utils";
import { Loader2, ArrowRight, CheckCircle2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  company: z.string().min(2, "Company name is required"),
  pain_point: z.string().min(10, "Please briefly describe your current challenge"),
  opt_in: z.boolean().refine(val => val === true, "You must opt-in to communications"),
});

type FormValues = z.infer<typeof formSchema>;

export function LeadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      pain_point: "",
      opt_in: false,
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      await axios.post("http://localhost:8000/leads", data);
      setIsSuccess(true);
    } catch (error) {
      console.error("Error submitting form", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 text-center animate-in fade-in zoom-in duration-500">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-6" />
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Request Received!</h3>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-sm">
          We're reviewing your details and will follow up via WhatsApp shortly. Check your phone!
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
          <input
            {...register("name")}
            placeholder="John Doe"
            className={cn("w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all", errors.name ? "border-red-500" : "border-zinc-200")}
          />
          {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Work Email</label>
          <input
            {...register("email")}
            placeholder="john@company.com"
            className={cn("w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all", errors.email ? "border-red-500" : "border-zinc-200")}
          />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">WhatsApp Number</label>
          <input
            {...register("phone")}
            placeholder="+1 234 567 8900"
            className={cn("w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all", errors.phone ? "border-red-500" : "border-zinc-200")}
          />
          {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Company Name</label>
          <input
            {...register("company")}
            placeholder="Acme Corp"
            className={cn("w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all", errors.company ? "border-red-500" : "border-zinc-200")}
          />
          {errors.company && <p className="text-xs text-red-500">{errors.company.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Biggest Challenge</label>
        <textarea
          {...register("pain_point")}
          placeholder="What's the main bottleneck in your current lead flow?"
          rows={3}
          className={cn("w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none", errors.pain_point ? "border-red-500" : "border-zinc-200")}
        />
        {errors.pain_point && <p className="text-xs text-red-500">{errors.pain_point.message}</p>}
      </div>

      <div className="flex items-start space-x-3 pt-2">
        <input
          type="checkbox"
          {...register("opt_in")}
          className="mt-1 w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
          id="opt_in"
        />
        <label htmlFor="opt_in" className="text-sm text-zinc-600 dark:text-zinc-400">
          I agree to receive automated follow-up messages and relevant updates via WhatsApp and SMS. You can opt out at any time.
        </label>
      </div>
      {errors.opt_in && <p className="text-xs text-red-500 mt-1">{errors.opt_in.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-6 py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <span>Get Started Now</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
