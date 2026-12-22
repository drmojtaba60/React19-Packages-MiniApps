import { openDB, type DBSchema, type IDBPDatabase } from "idb";

// These physical names and key paths are the contract of database version 1.
interface StoredRecord {
  id: string;
}
interface PlannerSchema extends DBSchema {
  appointments: { key: string; value: StoredRecord };
  tasks: { key: string; value: StoredRecord };
  meta: { key: string; value: boolean };
}
type TableName = "appointments" | "tasks";

export function createBrowserStorage(name = "roozban") {
  let connection: Promise<IDBPDatabase<PlannerSchema>> | undefined;
  const db = () =>
    (connection ??= openDB<PlannerSchema>(name, 1, {
      upgrade(database) {
        database.createObjectStore("appointments", { keyPath: "id" });
        database.createObjectStore("tasks", { keyPath: "id" });
        database.createObjectStore("meta");
      },
      blocking() {
        void close();
      },
      terminated() {
        connection = undefined;
      },
    }).catch((error) => {
      connection = undefined;
      throw error;
    }));

  async function close() {
    const current = connection;
    connection = undefined;
    if (current) (await current).close();
  }

  return {
    close,
    async list(table: TableName): Promise<unknown[]> {
      return (await db()).getAll(table);
    },
    async put(table: TableName, data: StoredRecord) {
      await (await db()).put(table, data);
    },
    async remove(table: TableName, id: string) {
      await (await db()).delete(table, id);
    },
    async seedOnce(
      table: TableName,
      marker: string,
      rows: readonly StoredRecord[],
    ) {
      const tx = (await db()).transaction([table, "meta"], "readwrite");
      try {
        if (!(await tx.objectStore("meta").get(marker))) {
          await Promise.all(rows.map((row) => tx.objectStore(table).put(row)));
          await tx.objectStore("meta").put(true, marker);
        }
        await tx.done;
      } catch (error) {
        await tx.done.catch(() => undefined);
        throw error;
      }
    },
  };
}
export type BrowserStorage = ReturnType<typeof createBrowserStorage>;
