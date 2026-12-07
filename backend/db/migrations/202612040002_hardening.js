exports.up = async (knex) => {
    for (const [tableName, columns] of Object.entries({
        general_accounts: ["opening_balance", "current_balance"],
        credit_accounts: ["credit_limit", "opening_outstanding", "current_outstanding"],
        transactions: ["amount"]
    })) {
        await knex.schema.alterTable(tableName, table => {
            for (const column of columns) {
                const moneyColumn = table.decimal(column, 15, 2).notNullable();
                if (["opening_balance", "current_balance", "opening_outstanding", "current_outstanding"].includes(column)) {
                    moneyColumn.defaultTo(0);
                }
                moneyColumn.alter();
            }
        });
    }

    await knex.schema.alterTable("users", table => {
        table.unique(["username"], "users_username_unique");
        table.unique(["email"], "users_email_unique");
    });
    await knex.schema.alterTable("general_accounts", table => {
        table.unique(["user_id", "name"], "general_accounts_user_name_unique");
        table.foreign("user_id", "general_accounts_user_fk").references("users.id").onDelete("CASCADE");
    });
    await knex.schema.alterTable("credit_accounts", table => {
        table.unique(["user_id", "name"], "credit_accounts_user_name_unique");
        table.foreign("user_id", "credit_accounts_user_fk").references("users.id").onDelete("CASCADE");
    });
    await knex.schema.alterTable("categories", table => {
        table.unique(["user_id", "name"], "categories_user_name_unique");
        table.foreign("user_id", "categories_user_fk").references("users.id").onDelete("CASCADE");
    });
    await knex.schema.alterTable("transactions", table => {
        table.foreign("user_id", "transactions_user_fk").references("users.id").onDelete("CASCADE");
        table.foreign("category_id", "transactions_category_fk").references("categories.id").onDelete("RESTRICT");
    });

    await knex.raw("CREATE INDEX transactions_user_date_id_idx ON transactions (user_id, transaction_datetime DESC, id DESC)");
    await knex.raw("CREATE INDEX transactions_account_date_idx ON transactions (account_id, transaction_datetime)");
    await knex.raw("CREATE INDEX transactions_user_category_date_idx ON transactions (user_id, category_id, transaction_datetime)");
};

exports.down = async (knex) => {
    await knex.raw("DROP INDEX transactions_user_category_date_idx ON transactions");
    await knex.raw("DROP INDEX transactions_account_date_idx ON transactions");
    await knex.raw("DROP INDEX transactions_user_date_id_idx ON transactions");
    await knex.schema.alterTable("transactions", table => {
        table.dropForeign("user_id", "transactions_user_fk");
        table.dropForeign("category_id", "transactions_category_fk");
    });
    await knex.schema.alterTable("categories", table => {
        table.dropForeign("user_id", "categories_user_fk");
        table.dropUnique(["user_id", "name"], "categories_user_name_unique");
    });
    await knex.schema.alterTable("credit_accounts", table => {
        table.dropForeign("user_id", "credit_accounts_user_fk");
        table.dropUnique(["user_id", "name"], "credit_accounts_user_name_unique");
    });
    await knex.schema.alterTable("general_accounts", table => {
        table.dropForeign("user_id", "general_accounts_user_fk");
        table.dropUnique(["user_id", "name"], "general_accounts_user_name_unique");
    });
    await knex.schema.alterTable("users", table => {
        table.dropUnique(["username"], "users_username_unique");
        table.dropUnique(["email"], "users_email_unique");
    });
    for (const [tableName, columns] of Object.entries({
        general_accounts: ["opening_balance", "current_balance"],
        credit_accounts: ["credit_limit", "opening_outstanding", "current_outstanding"],
        transactions: ["amount"]
    })) {
        await knex.schema.alterTable(tableName, table => {
            for (const column of columns) {
                const moneyColumn = table.float(column).notNullable();
                if (["opening_balance", "current_balance", "opening_outstanding", "current_outstanding"].includes(column)) {
                    moneyColumn.defaultTo(0);
                }
                moneyColumn.alter();
            }
        });
    }
};
