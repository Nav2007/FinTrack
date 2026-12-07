const { z } = require("zod");
const generalAccountSchema =z.object({
    name:z.string().trim().min(1,"Enter Account Name").max(50,"Maximum 50 characters allowed"),
    openingBalance:z.coerce.number().min(0,"Balance cannot be negative").max(9999999999999.99).refine(
        value => /^\d+(?:\.\d{1,2})?$/.test(String(value)),
        "Balance can have at most two decimal places"
    )
})
module.exports = {
    generalAccountSchema
};
