const {z}=require("zod")
const categoryValidationSchema=z.object({
    kind:z.enum(["income","expense"]).optional(),
    type:z.enum(["income","expense"]).optional(),
    name:z.string().trim().min(3,"A category name must be at least 3 characters long.").max(50,"A category name cannot be longer than 50.")
}).transform(v=>({ ...v, kind:v.kind || v.type })).refine(v=>!!v.kind,{path:['kind'],message:'Choose income or expense'});
const categoryIdSchema=z.object({id:z.coerce.number().int().positive()});

module.exports = { categoryValidationSchema, categoryIdSchema };
