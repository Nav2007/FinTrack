const toMinorUnits = (value) => {
    const text = String(value);
    const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(text);
    if (!match) throw new TypeError("Money values must have at most two decimal places");
    const sign = match[1] === "-" ? -1n : 1n;
    const whole = BigInt(match[2]);
    const fraction = BigInt((match[3] || "").padEnd(2, "0"));
    const minor = sign * (whole * 100n + fraction);
    const result = Number(minor);
    if (!Number.isSafeInteger(result)) throw new RangeError("Money value exceeds supported range");
    return result;
};

const fromMinorUnits = (minor) => {
    if (!Number.isSafeInteger(minor)) throw new RangeError("Minor units must be a safe integer");
    return `${minor < 0 ? "-" : ""}${Math.floor(Math.abs(minor) / 100)}.${String(Math.abs(minor) % 100).padStart(2, "0")}`;
};

module.exports = { toMinorUnits, fromMinorUnits };
