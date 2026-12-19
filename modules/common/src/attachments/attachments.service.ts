import { ApplicationRef, inject, Injectable } from '@angular/core';
import { Attachment } from 'idea-toolbox';

import { IDEAEnvironment } from '../../environment';
import { IDEAApiService } from '../api.service';
import { refreshVisibleIonicPages } from '../cdRefresh';

@Injectable({ providedIn: 'root' })
export class IDEAAttachmentsService {
  protected _env = inject(IDEAEnvironment);
  protected _api = inject(IDEAApiService);
  private _appRef = inject(ApplicationRef);

  /**
   * Upload a new attachment related to an entity and return the `attachmentId`.
   * The request for the upload URL declares the file in its body (`file: { type, size }`), so that a back-end can sign
   * the URL for that file alone and refuse one it doesn't accept (`Attachments.put({ file, accept })`, from idea-aws
   * 4.12.3) with the error "File type not accepted" or "File is too big". An upload that S3 refuses throws
   * "Upload failed", since nothing was stored under the ID.
   */
  async uploadAndGetId(
    file: File,
    entityPath: string | string[],
    options: { customAction?: string } = {}
  ): Promise<string> {
    try {
      const { maxFileUploadSizeMB } = this._env.idea.app;
      if (maxFileUploadSizeMB && bytesToMegaBytes(file.size) > maxFileUploadSizeMB) throw new Error('File is too big');
      const body = {
        action: options.customAction || 'GET_ATTACHMENT_UPLOAD_URL',
        file: { type: file.type, size: file.size }
      };
      const { url, id } = await this._api.patchResource(entityPath, { body });
      // a URL bound to the file is signed for the type declared above, which this header must carry as it is
      const res = await fetch(url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      if (!res.ok) throw new Error('Upload failed');
      return id;
    } finally {
      // The raw S3 `fetch` PUT settles outside the Angular zone; on the next macrotask refresh the
      // visible Ionic page(s) and tick the app shell so the caller's post-`await` state change renders
      // on Zone-based apps. See IDEAApiService.
      setTimeout(() => {
        refreshVisibleIonicPages();
        this._appRef.tick();
      });
    }
  }

  /**
   * Get the URL to download an attachment related to an entity.
   */
  async getDownloadURL(
    attachment: Attachment | string,
    entityPath: string | string[],
    options: { customAction?: string } = {}
  ): Promise<string> {
    const body = {
      action: options.customAction || 'GET_ATTACHMENT_DOWNLOAD_URL',
      attachmentId: typeof attachment === 'string' ? attachment : attachment.attachmentId
    };
    const { url } = await this._api.patchResource(entityPath, { body });
    return url;
  }
}

/**
 * Approximate conversion of bytes in MB.
 */
export const bytesToMegaBytes = (bytes: number): number => bytes / 1024 ** 2;
