"use client";

import { createContext, useState, ReactNode } from "react";
import { deleteImages, upsertImages } from "@/hooks/actions";

export interface ImgCardContextType {
  selectedImageCards: number[];
  handleClickImageCard: (id: number) => void;
  deleteSelectedImages: (projectId: string, teamId: string) => Promise<void>;
  upsertLabelToSelectedImages: (
    id: string,
    projectId: string,
    teamId: string
  ) => void;
}

export const ImgCardContext = createContext<ImgCardContextType | null>(null);

export const ImgCardProvider = ({ children }: { children: ReactNode }) => {
  const [selectedImageCards, setSelectedImageCards] = useState<number[]>([]);

  function handleClickImageCard(id: number) {
    setSelectedImageCards((prev) => {
      const isSelected = prev.some((_id) => _id === id);
      if (isSelected) {
        return prev.filter((_id) => _id !== id);
      }
      return [...prev, id];
    });
  }

  async function deleteSelectedImages(projectId: string, teamId: string) {
    await deleteImages(selectedImageCards, projectId, teamId);
    setSelectedImageCards([]);
  }

  async function upsertLabelToSelectedImages(id: string) {
    const labelId = parseInt(id);
    await upsertImages(selectedImageCards, labelId);
    setSelectedImageCards([]);
  }

  return (
    <ImgCardContext.Provider
      value={{
        selectedImageCards,
        handleClickImageCard,
        deleteSelectedImages,
        upsertLabelToSelectedImages,
      }}
    >
      {children}
    </ImgCardContext.Provider>
  );
};
