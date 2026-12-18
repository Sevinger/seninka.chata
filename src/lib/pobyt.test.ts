import test from "node:test";
import assert from "node:assert/strict";
import { dalsiDen, dnesVChate, odkazNaBooking, vyhodnotPobyt } from "./pobyt.ts";

test("today uses Czech midnight and civil dates ignore the DST hour", () => {
  assert.equal(dnesVChate(new Date("2026-12-17T23:30:00Z")), "2026-12-18");
  assert.equal(vyhodnotPobyt("2027-03-27", "2027-03-30", "5", "2027-03-27").noci, 3);
  assert.equal(dalsiDen("2028-02-29"), "2028-03-01");
});
test("rejects normalized-invalid dates, past dates, same-day checkout and fractional guests", () => {
  assert.ok(vyhodnotPobyt("2027-02-29", "2027-03-04", "3", "2027-02-27").chybyPoli.prijezd);
  assert.ok(vyhodnotPobyt("2027-02-27", "2027-03-04", "3", "2027-02-28").chybyPoli.prijezd);
  const { noci, chybyPoli } = vyhodnotPobyt("2027-02-27", "2027-02-27", "2.5", "2027-02-27");
  assert.equal(noci, null);
  assert.ok(chybyPoli.odjezd && chybyPoli.osoby);
});
test("only configured HTTPS Booking.com property URLs are accepted", () => {
  assert.equal(odkazNaBooking(null), null);
  assert.equal(odkazNaBooking("https://booking.com.example.com/hotel/cz/test.html"), null);
  assert.equal(odkazNaBooking("https://www.booking.com/hotel/cz/test.cs.html"), "https://www.booking.com/hotel/cz/test.cs.html");
});
