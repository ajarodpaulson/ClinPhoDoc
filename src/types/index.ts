export type PhotoSetMeta = {
  createdAt: string;
  isCharted: boolean;
  photoCount: number;
  notificationId?: string;
  identifier?: string;
  type?: string;
  description?: string;
};

export type PhotoSet = {
  key: string;
  thumbnailUri: string;
  meta: PhotoSetMeta;
};
