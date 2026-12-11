import React, { ViewTransition } from "react";

/**
 * Page-level React 19.3 ViewTransition surface.
 * Uses transitionTypes ("nav-forward" / "nav-back") when triggered from directional Links,
 * and a refined subtle fade fallback on standard route transitions.
 */
export function RouteTransitionSurface({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "route-fade",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "route-fade",
      }}
      default="none"
    >
      <div className="w-full">{children}</div>
    </ViewTransition>
  );
}

/**
 * Shared-element morph wrapper between card thumbnail and detail hero.
 * Ensure `name` is unique among simultaneously mounted cards (e.g. `property-hero-${slug}`).
 */
export function SharedElementTransition({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

/**
 * Paired Suspense fallback/content reveal transitions.
 */
export function SuspenseExitTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition exit="slide-down" default="none">
      {children}
    </ViewTransition>
  );
}

export function SuspenseEnterTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition enter="slide-up" default="none">
      {children}
    </ViewTransition>
  );
}
