const categories = [
    ...["Food", "Housing", "Transportation", "Utilities", "Shopping", "Healthcare", "Education", "Entertainment", "Other"]
        .map(name => ({ user_id: null, type: "expense", name })),
    ...["Salary", "Freelance", "Business", "Investment", "Gift", "Other"]
        .map(name => ({ user_id: null, type: "income", name }))
];

exports.seed = async (knex) => {
    for (const category of categories) {
        const existing = await knex("categories")
            .whereNull("user_id")
            .where({ type: category.type, name: category.name })
            .first("id");
        if (!existing) await knex("categories").insert(category);
    }
};
