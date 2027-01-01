// Backend.AI Client Interface
export interface BAIClient {
  isManagerVersionCompatibleWith: (version: string) => boolean;
  vfolder: {
    info: (name: string) => Promise<vfolderInfo>;
    list: (path: string) => Promise<any>;
    list_all_hosts: () => Promise<{
      allowed: Array<string>;
      default: string;
    }>;
    list_files: (
      path: string,
      id: string,
    ) => Promise<{ items: Array<VFolderFile> }>;
    delete_files: (
      files: Array<string>,
      name: string,
    ) => Promise<{
      deleted: Array<string>;
      failed: Array<{ path: string; error: unknown }>;
    }>;
    mkdir: (path: string, name: string | null) => Promise<void>;
    request_download_token: (
      file: string,
      name: string,
      archive?: boolean,
    ) => Promise<VFolderDownloadToken>;
    request_download_archive: (
      files: Array<string>,
      name: string,
      filename?: string,
    ) => Promise<VFolderDownloadToken>;
    read_file: (path: string, name: string) => Promise<Blob>;
    save_file: (
      path: string,
      content: Blob,
      name: string,
      overwrite?: boolean,
    ) => Promise<void>;
    /** The parts of the folder file API that an upload uses. */
    files: {
      token: (
        vfolderId: string,
        operations: Array<'upload'>,
      ) => Promise<{ token: string; url: string; expiresAt: string }>;
      discardToken: (
        vfolderId: string,
        operations: Array<'upload'>,
        issued: Promise<{ token: string; url: string; expiresAt: string }>,
      ) => void;
      request: (
        vfolderId: string,
        operations: Array<'upload'>,
        route: string,
        init?: RequestInit,
      ) => Promise<Response>;
      mkdir: (vfolderId: string, path: string) => Promise<void>;
    };
    rename_file: (
      target_path: string,
      new_name: string,
      targetFolder: string,
    ) => Promise<void>;
  };
  current_group_id: () => string;
  current_group: string;
  user_uuid: string;
  email: string;
  accessKey: string;
  _config: BackendAIConfig;
  supports: (feature: string) => boolean;
  utils: {
    elapsedTime: (
      start: string | Date | number,
      end?: string | Date | number | null,
    ) => string;
  };
}

export type BackendAIConfig = {
  domainName: string;
  [key: string]: any;
};

export type VFolderFile = {
  name: string;
  // `OTHER` is a symbolic link or a special file: not to enter or read.
  type: 'FILE' | 'DIRECTORY' | 'OTHER';
  size: number;
  mode: number;
  modified: string;
  // The name is not UTF-8, so no request can name the entry.
  invalid_name?: boolean;
};

export type vfolderInfo = {
  cloneable: boolean;
  created_at: string;
  group: string | null;
  host: string;
  id: string;
  is_owner: boolean;
  last_used: string;
  name: string;
  num_files: number;
  permission: string;
  quota_scope_id: string;
  status: string;
  type: string;
  usage_mode: string;
  used_bytes: number;
  user: string;
};

export type VFolderDownloadToken = {
  token: string;
  url: string;
};
