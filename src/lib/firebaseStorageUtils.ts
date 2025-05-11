import { ref, getDownloadURL, uploadString } from 'firebase/storage';
import { storage } from '@/app/layout';

export async function readFile(path: string, createIfNotExist: boolean = false, defaultContent: string = '') {
    const storageRef = ref(storage, path);
    const fileUrl = await getDownloadURL(storageRef)
      .then((url) => url)
      .catch(() => null);
    if (!fileUrl) {
      if (createIfNotExist) {
        try {
          await uploadString(storageRef, defaultContent);
        } catch (error) {
          console.error('Error creating file:', error);
          throw error;
        }
      }
      return null;
    }
    const fileContent = await fetch(fileUrl).then(res => res.text());
    return fileContent;
  }