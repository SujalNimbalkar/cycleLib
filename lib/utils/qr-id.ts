import { nanoid } from "nanoid";

/**
 * Opaque identifier encoded in a student's QR membership card.
 * Deliberately unrelated to name/class/village — if a card is lost or
 * photographed, it reveals nothing about the student.
 */
export function generateStudentQrIdentifier(): string {
  return `std_${nanoid(12)}`;
}

/**
 * Bicycles aren't sensitive, so their QR identifier is just their human-readable
 * bicycle ID (e.g. "CB-001") — convenient for printed labels and manual entry.
 */
export function bicycleQrIdentifier(bicycleId: string): string {
  return bicycleId;
}
