"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface SectionCardProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  className?: string;
}

export default function SectionCard({ icon: Icon, title, children, className = "" }: SectionCardProps) {
  return (
    <div className={`bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 p-6 md:p-8 ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-primary/10 rounded-xl">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <h3 className="text-xl font-semibold text-darktext">{title}</h3>
      </div>
      <div className="text-gray-600 leading-relaxed">
        {children}
      </div>
    </div>
  );
}
