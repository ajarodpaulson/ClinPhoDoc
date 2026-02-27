export type PhotoSetMeta = {
  createdAt: string;
  isCharted: boolean;
  photoCount: number;
  identifier?: string;
  description?: string;
};

export type PhotoSet = {
  key: string;
  thumbnailUri: string;
  meta: PhotoSetMeta;
};
