import React from "react";

type PhotoSetsContextValue = {
  refreshId: number;
  bumpRefresh: () => void;
};

const PhotoSetsContext = React.createContext<PhotoSetsContextValue | undefined>(
  undefined,
);

export function PhotoSetsProvider({ children }: { children: React.ReactNode }) {
  const [refreshId, setRefreshId] = React.useState(0);

  const bumpRefresh = React.useCallback(() => {
    console.log('bump refresh called');
    setRefreshId((prev) => prev + 1);
  }, []);

  return (
    <PhotoSetsContext.Provider value={{ refreshId, bumpRefresh }}>
      {children}
    </PhotoSetsContext.Provider>
  );
}

export function usePhotoSetsRefresh() {
  const ctx = React.useContext(PhotoSetsContext);
  if (!ctx) {
    throw new Error("usePhotoSetsRefresh must be used within PhotoSetsProvider");
  }
  return ctx;
}
