"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Scope language to the project journey. Navigation and articles have
// their own language, and form links explicitly carry the visitor's choice.
type Language = [boolean, (hindi: boolean) => void];
const ProjectLanguageContext = createContext<Language | null>(null);

export function ProjectLanguage({ children }: { children: ReactNode }) {
  const language = useState(false);
  return (
    <ProjectLanguageContext.Provider value={language}>
      {children}
    </ProjectLanguageContext.Provider>
  );
}

export function useProjectLanguage(): Language {
  const language = useContext(ProjectLanguageContext);
  const local = useState(false);
  return language ?? local;
}
