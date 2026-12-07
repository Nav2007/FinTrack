const { z } = require('zod');
const minor = value => { if (!/^\d+(?:\.\d{1,2})?$/.test(String(value))) return -1n; const [whole, fraction = ''] = String(value).split('.'); return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')); };
const money = z.union([z.string(),z.number()]).transform(String)
    .refine(v => /^\d+(?:\.\d{1,2})?$/.test(v), 'Amount must have at most two decimal places')
    .refine(v => minor(v) <= 999999999999999n, 'Amount exceeds the supported limit');
const accountSchema = z.object({
    name: z.string().trim().min(1).max(50),
    type: z.enum(['checking','savings','cash','wallet','credit_card']),
    openingBalance: money,
    creditLimit: money.optional(), dueDay: z.coerce.number().int().min(1).max(31).optional()
}).superRefine((v, ctx) => {
    if (v.type === 'credit_card') {
        if (v.creditLimit == null || minor(v.creditLimit) === 0n) ctx.addIssue({ code: 'custom', path: ['creditLimit'], message: 'Credit limit must be positive' });
        if (v.dueDay == null) ctx.addIssue({ code: 'custom', path: ['dueDay'], message: 'Due day is required for credit cards' });
        if (v.creditLimit != null && minor(v.openingBalance) > minor(v.creditLimit)) ctx.addIssue({ code: 'custom', path: ['openingBalance'], message: 'Outstanding cannot exceed the credit limit' });
    } else if (v.creditLimit != null || v.dueDay != null) ctx.addIssue({ code: 'custom', path: ['type'], message: 'Credit details apply only to credit cards' });
});
const accountUpdateSchema = z.object({ name: z.string().trim().min(1).max(50).optional(), color: z.string().max(32).optional(), archive: z.boolean().optional(), isArchived: z.boolean().optional() }).refine(v => Object.keys(v).length > 0).transform(v => ({...v,isArchived:v.archive ?? v.isArchived}));
const accountIdSchema = z.object({ id: z.coerce.number().int().positive() });
module.exports = { accountSchema, accountUpdateSchema, accountIdSchema };
