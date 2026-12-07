import { demoWorkspace } from "./demo";
import type { Workspace } from "./types";

const channelName = "folio-inr-workspace";
const workspaceKey = "current";
let connection: Promise<IDBDatabase> | undefined;

function request<T>(operation: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result);
    operation.onerror = () => reject(operation.error);
  });
}

function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    // Keep the INR workspace separate from any USD records saved by earlier builds.
    const open = indexedDB.open("folio-inr", 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore("workspace");
      open.result.createObjectStore("files");
    };
    open.onsuccess = () => {
      const db = open.result;
      db.onversionchange = () => {
        db.close();
        connection = undefined;
      };
      resolve(db);
    };
    open.onerror = () => {
      connection = undefined;
      reject(open.error);
    };
  });
  return connection;
}

type FileChanges = {
  add?: { id: string; file: File };
  remove?: (workspace: Workspace) => string[];
};

export async function updateWorkspace(
  update: (workspace: Workspace) => Workspace = workspace => workspace,
  files?: FileChanges,
) {
  const db = await database();
  // Read and update in one transaction so two open tabs can both save changes.
  return new Promise<Workspace>((resolve, reject) => {
    const transaction = db.transaction(["workspace", "files"], "readwrite");
    const records = transaction.objectStore("workspace");
    const attachments = transaction.objectStore("files");
    const read = records.get(workspaceKey);
    let result: Workspace;
    let updateError: unknown;

    read.onsuccess = () => {
      try {
        const current: Workspace | undefined = read.result;
        const workspace = current ?? demoWorkspace();
        result = update(workspace);
        if (result !== current) records.put(result, workspaceKey);
        if (files?.add) attachments.put(files.add.file, files.add.id);
        for (const id of files?.remove?.(workspace) ?? []) attachments.delete(id);
      } catch (error) {
        updateError = error;
        transaction.abort();
      }
    };

    transaction.oncomplete = () => {
      if (files || read.result !== result && read.result) notifyTabs();
      resolve(result);
    };
    transaction.onabort = () => reject(updateError ?? transaction.error ?? new Error("The workspace could not be saved."));
  });
}

function notifyTabs() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(channelName);
  channel.postMessage("updated");
  channel.close();
}

export function watchWorkspace(onChange: () => void) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(channelName);
  channel.onmessage = onChange;
  return () => channel.close();
}

export async function readAttachment(id: string) {
  const db = await database();
  return request<Blob | undefined>(db.transaction("files").objectStore("files").get(id));
}
