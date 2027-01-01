import { describe, expect, it } from "vitest";
import { business, navigation } from "../src/data/site";
import { formatDate } from "../src/utils/content";

describe("business information", () => {
  it("provides readable and dialable contact details", () => {
    expect(business.phoneDisplay).toBe("(250) 770-8962");
    expect(business.phoneHref).toBe("tel:+12507708962");
    expect(business.email).toBe("info@sewingmachineservicebywayne.com");
    expect(business.appointmentOnly).toBe(true);
  });

  it("keeps primary navigation simple and unique", () => {
    const paths = navigation.map((item) => item.href);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(["/services", "/drop-off", "/blog", "/about", "/contact"]);
    expect(navigation.every((item) => item.label.length > 2)).toBe(true);
  });
});

describe("date formatting", () => {
  it("formats ISO dates consistently without timezone shifts", () => {
    expect(formatDate("2021-12-02")).toBe("December 2, 2021");
    expect(formatDate("2016-01-15")).toBe("January 15, 2016");
  });
});
