import { showToast } from "@/components/toaster";

type ProgressWrapOptions = {
  title?: string;
  message: string;
};

const progressWrap = <T>(
  fn: () => T,
  { title = "Something went wrong", message }: ProgressWrapOptions,
): T | undefined => {
  try {
    return fn();
  } catch (error) {
    showToast(`${title}: ${message}`, "ERROR");
    return undefined;
  }
};

const progressWrapAsync = async <T>(
  fn: () => Promise<T>,
  { title = "Something went wrong", message }: ProgressWrapOptions,
): Promise<T | undefined> => {
  try {
    return await fn();
  } catch (error) {
    showToast(`${title}: ${message}`, "ERROR");
    return undefined;
  }
};

export { progressWrap, progressWrapAsync };
