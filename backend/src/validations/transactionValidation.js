const {z}=require("zod")
const transactionSchema=z.object({
    accountType:z.enum(['credit','general']),
    accountId:z.coerce.number().int().positive(),
    transactionType:z.enum(['income','expense']),
    categoryId:z.coerce.number().int().positive(),
    amount:z.coerce.number().positive().max(9999999999999.99).refine(
        value => /^\d+(?:\.\d{1,2})?$/.test(String(value)),
        "Amount can have at most two decimal places"
    ),
    description:z.string().trim().max(255,"Maximum characters in description cannot exceed 255").min(1,"please enter description"),
    transactionDateTime:z.string().datetime().refine(value=>new Date(value)<=new Date(),{
                        message: "Transaction date and time cannot be in the future."})
})

const filterSchema=z.object({
    minAmt:z.coerce.number().nonnegative().optional(),
    maxAmt:z.coerce.number().nonnegative().optional(),
    startDate:z.coerce.date().refine(value=>value<=new Date(),{message: "Transaction date and time cannot be in the future."}).optional(),
    endDate:z.coerce.date().refine(value=>value<=new Date(),{message: "Transaction date and time cannot be in the future."}).optional(),
    accountId:z.coerce.number().int().optional(),
    accountType:z.enum(["general","credit"]).optional(),
    limit:z.coerce.number().int().min(1).max(100).default(20),
    cursor:z.string().min(1).max(512).optional()
}).superRefine((data,ctx)=>{
    if(data.startDate!==undefined&&data.endDate!==undefined&&data.startDate>data.endDate){
        ctx.addIssue({code:z.ZodIssueCode.custom,path:["startDate"],message:"Start date must be before end date"})
    }
    if(data.minAmt!==undefined&&data.maxAmt!==undefined&&data.minAmt>data.maxAmt){
        ctx.addIssue({code:z.ZodIssueCode.custom,path:["minAmt"],message:"Minimum amount should be less than maximum amount"})
    }
    if((data.accountId!==undefined&&data.accountType===undefined)||(!(data.accountId===undefined)&&data.accountType!==undefined)){
        ctx.addIssue({code:z.ZodIssueCode.custom,path:["accountType"],message:"Fill none or fill both"})
    }
})

module.exports = {
    transactionSchema,
    filterSchema,
    transactionIdSchema: z.object({ transactionId: z.coerce.number().int().positive() })
};
