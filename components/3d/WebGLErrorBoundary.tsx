"use client";

import React from "react";
import Image from "next/image";
import { AlertTriangle } from "lucide-react";

interface Props {
  fallbackImage: string;
  title: string;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative flex aspect-[16/9] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-brand-orange/35 bg-brand-black text-white">
          <Image
            src={this.props.fallbackImage}
            alt={this.props.title}
            fill
            className="object-cover opacity-35"
          />
          <div className="relative z-10 max-w-md rounded-2xl border border-brand-orange/40 bg-black/90 p-6 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-brand-orange" />
            <h3 className="mt-3 font-editorial text-2xl">
              3D WebGL Fallback Active
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Your device or browser could not initialize the 3D WebGL model.
              Showing architectural photography &amp; floor plans instead.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
