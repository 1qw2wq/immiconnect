import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';
// import { put } from '@vercel/blob';

/**
 * Modular Storage Service
 * 
 * Default implementation uses Firebase Storage.
 * To switch to Vercel Blob:
 * 1. Install @vercel/blob: npm install @vercel/blob
 * 2. Set VERCEL_BLOB_READ_WRITE_TOKEN in your environment.
 * 3. Uncomment Vercel Blob code below and comment out Firebase code.
 */

export const StorageService = {
  /**
   * Upload a file with optional progress callback
   */
  async uploadFile(
    file: File, 
    path: string, 
    onProgress?: (progress: number) => void
  ): Promise<string> {
    try {
      // --- VERCEL BLOB IMPLEMENTATION (Current Default for Demo) ---
      const { upload } = await import('@vercel/blob/client');
      
      const blob = await upload(path, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        onUploadProgress: (progressEvent) => {
          if (onProgress) onProgress(progressEvent.percentage);
        }
      });
      
      return blob.url;

      /*
      // --- FIREBASE STORAGE IMPLEMENTATION (Fallback) ---
      const { ref, uploadBytesResumable, getDownloadURL } = await import('firebase/storage');
      const { storage } = await import('../firebase');
      
      const storageRef = ref(storage, path);
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            if (onProgress) onProgress(progress);
          },
          (error) => reject(error),
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          }
        );
      });
      */
    } catch (error) {
      console.error("Storage upload failed:", error);
      // If Vercel Blob is not configured, you might see errors here.
      // Make sure BLOB_READ_WRITE_TOKEN is set in your environment.
      throw error;
    }
  },

  /**
   * Delete a file from storage
   */
  async deleteFile(path: string): Promise<void> {
    try {
      // --- VERCEL BLOB IMPLEMENTATION ---
      const response = await fetch(`/api/upload/delete?url=${encodeURIComponent(path)}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete blob');
      }

      /*
      // --- FIREBASE STORAGE IMPLEMENTATION (Fallback) ---
      const { ref, deleteObject } = await import('firebase/storage');
      const { storage } = await import('../firebase');
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      */
    } catch (error) {
      console.error("Storage deletion failed:", error);
      throw error;
    }
  }
};
