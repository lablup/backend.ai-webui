/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
export type UserStatsDataKey =
  | 'num_sessions'
  | 'cpu_allocated'
  | 'mem_allocated'
  | 'gpu_allocated'
  | 'io_read_bytes'
  | 'io_write_bytes'
  | 'disk_used';

export type UserStatsData = {
  date: number;
} & {
  [key in UserStatsDataKey]: {
    value: number;
    unit_hint: string;
  };
};

type BackendAIConfig = {
  _apiVersionMajor: string;
  _apiVersion: string;
  _hashType: string;
  _endpoint: string;
  endpoint: string;
  _endpointHost: string;
  accessKey: string;
  secretKey: string;
  _secretKey: string;
  _userId: string;
  _password: string;
  _proxyURL: string;
  _proxyToken: string;
  connectionMode: string;
  _session_id: string;
  domainName: string;
  domainId: string;
  proxyURL: string;
};

type KeypairInfoField =
  | 'access_key'
  | 'secret_key'
  | 'is_active'
  | 'is_admin'
  | 'user_id'
  | 'created_at'
  | 'last_used'
  | 'concurrency_limit'
  | 'concurrency_used'
  | 'rate_limit'
  | 'num_queries'
  | 'resource_policy';

export type BackendAIClient = {
  vfolder: {
    create: (
      name: string,
      host: string,
      group: string,
      usageMode: string,
      permissions: string,
      cloneable?: boolean,
    ) => Promise<any>;
    list: (path: string) => Promise<any>;
    list_all_hosts: () => Promise<any>;
    list_files: (path: string, id: string) => Promise<any>;
    list_allowed_types: () => Promise<string[]>;
    delete_files: (
      files: Array<string>,
      recursive: boolean,
      name: string,
    ) => Promise<any>;
    clone: (input: any, name: string) => Promise<any>;
    delete_by_id: (id: string) => Promise<any>;
    restore_from_trash_bin: (id: string) => Promise<any>;
    delete_from_trash_bin: (id: string) => Promise<any>;
    rename: (newName: string, id: string) => Promise<any>;
    update_folder: (input: any, id: string) => Promise<any>;
    invitations: () => Promise<any>;
    invite: (perm: string, emails: string[], id: string) => Promise<any>;
    accept_invitation: (inv_id: string) => Promise<any>;
    delete_invitation: (inv_id: string) => Promise<any>;
    modify_invitee_permission(input: {
      perm: string | null;
      user: string;
      vfolder: string;
    }): Promise<any>;
    leave_invited(
      name: string | null,
      sharedUserUuid?: string | null,
    ): Promise<any>;
    info: (name: string) => Promise<any>;
    mkdir: (
      path: string,
      name: string | null,
      parents: string | null,
      exist_ok: string | null,
    ) => Promise<any>;
    request_download_token: (
      file: string,
      name: string,
      archive?: boolean,
    ) => Promise<any>;
    request_download_archive: (
      files: Array<string>,
      name: string,
      filename?: string,
    ) => Promise<any>;
    read_file: (path: string, name: string) => Promise<Blob>;
    save_file: (
      path: string,
      content: Blob,
      name: string,
      overwrite?: boolean,
    ) => Promise<void>;
    create_upload_session: (
      path: string,
      fs: object,
      name?: string,
    ) => Promise<any>;
    rename_file: (
      target_path: string,
      new_name: string,
      targetFolder: string,
      is_dir: boolean,
    ) => Promise<any>;
  };
  supports: (feature: string) => boolean;
  [key: string]: any;
  _config: BackendAIConfig;
  isManagerVersionCompatibleWith: (version: string) => boolean;
  newSignedRequest: (
    method: string,
    queryString: string,
    body?: any,
    serviceName?: string | null,
    secure?: boolean,
  ) => any;
  _wrapWithPromise: (
    request: any,
    rawFile?: boolean,
    signal?: AbortSignal | null,
    timeout?: number,
    retry?: number,
  ) => Promise<any>;
  utils: {
    elapsedTime: (
      start: string | Date | number,
      end?: string | Date | number | null,
    ) => string;
  };
  maintenance: {
    rescan_images: (
      registry?: string,
      project?: string,
    ) => Promise<{
      rescan_images: {
        msg: string;
        ok: boolean;
        task_id: string;
      };
    }>;
    [key: string]: any;
  };
  resources: {
    user_stats: () => Promise<UserStatsData[]>;
    [key: string]: any;
  };
  keypair: {
    info: (accessKey: string, fields: KeypairInfoField[]) => Promise<any>;
    [key: string]: any;
  };
  setting: {
    list: (prefix?: string) => Promise<any>;
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<any>;
    delete: (key: string, prefix?: boolean) => Promise<any>;
  };
  start_watcher_agent: (agentId: string) => Promise<any>;
  stop_watcher_agent: (agentId: string) => Promise<any>;
  restart_watcher_agent: (agentId: string) => Promise<any>;
  current_group_id: () => string;
  current_group: string;
  user_uuid: string;
  email: string;
  accessKey: string;
};
