import { PhotoSetMeta } from "@/types";
import { progressWrap, progressWrapAsync } from "@/util/miscellaneous/progress-wrap";
import * as FileSystem from "expo-file-system";
import * as Notifications from "expo-notifications";

const getPhotoSetDir = (dirName: string) =>
  new FileSystem.Directory(FileSystem.Paths.document, "photos", dirName);

const createPhotoSetDir = (): string => {
  const photoSetCreatedAt = new Date().toISOString();
  const dirName = photoSetCreatedAt.replace(/[:.]/g, "-");
  const photosDir = getPhotoSetDir(dirName);

  progressWrap(
    () => {
      if (!photosDir.exists) {
        photosDir.create();
        const metaFile = new FileSystem.File(photosDir, "meta.json");
        const meta: PhotoSetMeta = {
          createdAt: photoSetCreatedAt,
          isCharted: false,
          photoCount: 0,
        };
        metaFile.write(JSON.stringify(meta));
      }
    },
    {
      title: "Storage error",
      message: "Unable to create a new photo set.",
    },
  );

  return dirName;
};

// invariant: metaFile must already exist
const addPhotoToPhotoSetDir = ({
  dirName,
  currentFilename,
}: {
  dirName: string;
  currentFilename: string;
}) => {
  progressWrap(
    () => {
      const photosDir = getPhotoSetDir(dirName);

      const metaFile = new FileSystem.File(photosDir, "meta.json");
      const meta = JSON.parse(metaFile.textSync());
      const photoCount = meta.photoCount;
      const destinationFilename =
        photoCount === 0 ? "thumbnail.jpg" : `photo-${Date.now()}.jpg`;
      const destination = new FileSystem.File(photosDir, destinationFilename);
      const source = new FileSystem.File(currentFilename);
      source.move(destination);

      meta.photoCount += 1;

      metaFile.write(JSON.stringify(meta));
    },
    {
      title: "Save failed",
      message: "Unable to save the photo. Please try again.",
    },
  );
};

const updatePhotoSetMeta = (
  dirName: string,
  updatedData: Partial<PhotoSetMeta>,
) => {
  progressWrap(
    () => {
      const metaFile = new FileSystem.File(getPhotoSetDir(dirName), "meta.json");
      const meta = JSON.parse(metaFile.textSync());

      for (const [key, value] of Object.entries(updatedData)) {
        meta[key] = value || undefined;
      }
      metaFile.write(JSON.stringify(meta));
    },
    {
      title: "Save failed",
      message: "Unable to update photo details.",
    },
  );
};

const updatePhotoSetNotes = (dirName: string, updatedNotes: string) => {
  progressWrap(
    () => {
      const notesFile = new FileSystem.File(getPhotoSetDir(dirName), "notes.txt");
      if (updatedNotes) {
        notesFile.write(updatedNotes);
      } else if (notesFile.exists) {
        notesFile.delete();
      }
    },
    {
      title: "Save failed",
      message: "Unable to update notes.",
    },
  );
};

const deletePhotoSetDir = async (dirName: string) => {
  const dir = getPhotoSetDir(dirName);
  if (!dir.exists) return;

  await progressWrapAsync(
    async () => {
      try {
        const metaFile = new FileSystem.File(dir, "meta.json");
        const meta: PhotoSetMeta = JSON.parse(metaFile.textSync());
        if (meta.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(
            meta.notificationId,
          );
        }
      } catch (error) {
        // Best-effort cleanup; still delete the directory.
      }

      dir.delete();
    },
    {
      title: "Delete failed",
      message: "Unable to delete the photo set.",
    },
  );
};

const deleteAllPhotoSets = async () => {
  await progressWrapAsync(
    async () => {
      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
      );

      if (!photosDir.exists) return;

      const allPhotoSetDirs = photosDir.list();

      await Promise.all(
        allPhotoSetDirs.map((photoSetDir) => deletePhotoSetDir(photoSetDir.name)),
      );
    },
    {
      title: "Delete failed",
      message: "Unable to delete photo sets.",
    },
  );
};

const cleanupEmptyPhotoSets = async (dirs: FileSystem.Directory[]) => {
  await progressWrapAsync(
    async () => {
      for (const dir of dirs) {
        const metaFile = new FileSystem.File(dir, "meta.json");
        let meta: PhotoSetMeta;
        try {
          meta = JSON.parse(metaFile.textSync());
        } catch (error) {
          dir.delete();
          continue;
        }
        if (meta.photoCount === 0) {
          if (meta.notificationId) {
            await Notifications.cancelScheduledNotificationAsync(
              meta.notificationId,
            );
          }
          dir.delete();
        }
      }
    },
    {
      title: "Cleanup failed",
      message: "Unable to clean up empty photo sets.",
    },
  );
};

export default {
  createPhotoSetDir,
  addPhotoToPhotoSetDir,
  updatePhotoSetMeta,
  updatePhotoSetNotes,
  deletePhotoSetDir,
  deleteAllPhotoSets,
  cleanupEmptyPhotoSets,
};
