import "fake-indexeddb/auto";
import { deleteDB, openDB } from "idb";
import { afterEach, describe, expect, it } from "vitest";
import {
  createBrowserStorage,
  type BrowserStorage,
} from "@roozban/browser-storage";
import { createAppointmentsApi } from "../api/appointments-api";
import { readAppointmentDate } from "../guards/appointment-route-guard";
import type { Appointment } from "../types/appointment";

const appointment: Appointment = {
  id: "old",
  title: "نمونه",
  date: "2026-12-22",
  time: "10:00",
  category: "work",
  message: "",
  details: "",
};
const dbName = "roozban-appointments-v1-test";
const connections: BrowserStorage[] = [];
function connect() {
  const storage = createBrowserStorage(dbName);
  connections.push(storage);
  return storage;
}
afterEach(async () => {
  await Promise.all(
    connections.splice(0).map((connection) => connection.close()),
  );
  await deleteDB(dbName);
});

describe("appointments feature", () => {
  it("preserves records and demo marker from the previous IndexedDB schema", async () => {
    const legacy = await openDB(dbName, 1, {
      upgrade(database) {
        database.createObjectStore("appointments", { keyPath: "id" });
        database.createObjectStore("tasks", { keyPath: "id" });
        database.createObjectStore("meta");
      },
    });
    await legacy.put("appointments", appointment);
    await legacy.put("meta", true, "initialized");
    legacy.close();
    const api = createAppointmentsApi(connect(), () => [
      { ...appointment, id: "demo" },
    ]);
    expect(await api.list()).toEqual([appointment]);
    await api.remove(appointment.id);
    expect(
      await createAppointmentsApi(connect(), () => [appointment]).list(),
    ).toEqual([]);
  });
  it("seeds once even across concurrent connections", async () => {
    const first = createAppointmentsApi(connect(), () => [appointment]);
    const second = createAppointmentsApi(connect(), () => [appointment]);
    expect(await Promise.all([first.list(), second.list()])).toEqual([
      [appointment],
      [appointment],
    ]);
    await first.remove(appointment.id);
    expect(await second.list()).toEqual([]);
  });
  it("guards agenda routes against invalid or unsupported civil dates", () => {
    expect(readAppointmentDate(new URLSearchParams("date=2026-12-22"))).toBe(
      "2026-12-22",
    );
    expect(
      readAppointmentDate(new URLSearchParams("date=2026-02-30")),
    ).toBeUndefined();
    expect(
      readAppointmentDate(new URLSearchParams("date=9999-01-01")),
    ).toBeUndefined();
  });
});
