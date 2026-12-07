const groups = ['Bills & Utilities', 'Needs', 'Wants', 'Savings & Investments', 'Income'];
const categories = [
    ...['Housing', 'Utilities'].map(name => ({ kind: 'expense', name, group: 'Bills & Utilities' })),
    ...['Food', 'Transportation', 'Healthcare', 'Education'].map(name => ({ kind: 'expense', name, group: 'Needs' })),
    ...['Shopping', 'Entertainment', 'Other'].map(name => ({ kind: 'expense', name, group: 'Wants' })),
    ...['Investment'].map(name => ({ kind: 'income', name, group: 'Savings & Investments' })),
    ...['Salary', 'Freelance', 'Business', 'Gift', 'Other'].map(name => ({ kind: 'income', name, group: 'Income' }))
];

exports.seed = async (knex) => {
    const groupIds = {};
    for (let i = 0; i < groups.length; i += 1) {
        const name = groups[i];
        const existing = await knex('category_groups').whereNull('user_id').where({ name }).first('id');
        if (existing) groupIds[name] = existing.id;
        else {
            const [inserted] = await knex('category_groups').insert({ user_id: null, name, sort_order: i }).returning('id');
            groupIds[name] = inserted.id;
        }
    }
    for (const category of categories) {
        await knex('categories').insert({ user_id: null, kind: category.kind, name: category.name, group_id: groupIds[category.group] })
            .onConflict(knex.raw('(kind, lower(name)) WHERE user_id IS NULL')).ignore();
    }
};
