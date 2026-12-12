import { describe, expect, it } from "vitest";
import { toHinglish } from "./hinglish";

describe("toHinglish", () => {
  it("writes Hindi the way people type it and keeps English words", () => {
    expect(toHinglish("चलिए देखते हैं कि screen पर क्या क्या है")).toBe("chaliye dekhte hain ki screen par kya kya hai");
    expect(toHinglish("मुझे लगता है कि हमें स्वागत करना चाहिए।")).toBe("mujhe lagta hai ki hamein swagat karna chahiye.");
    expect(toHinglish("इस tutorial में हम window के भागों के बारे में सीखेंगे")).toBe("is tutorial mein hum window ke bhagon ke bare mein seekhenge");
  });
  it("leaves text without Devanagari unchanged", () => {
    expect(toHinglish("Hello, this is fine 123")).toBe("Hello, this is fine 123");
  });
});
