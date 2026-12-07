exports.up = async (knex) => {
    await knex.schema.createTable("users", table => {
        table.increments("id").unsigned().primary();
        table.string("first_name", 100).notNullable();
        table.string("last_name", 100).nullable();
        table.string("username", 20).notNullable();
        table.string("email", 255).notNullable();
        table.string("password_hash", 255).notNullable();
        table.specificType("currency", "CHAR(3)").notNullable().defaultTo("INR");
        table.text("profile_photo").nullable();
        table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable("general_accounts", table => {
        table.increments("id").unsigned().primary();
        table.integer("user_id").unsigned().notNullable();
        table.string("name", 50).notNullable();
        table.float("opening_balance").notNullable().defaultTo(0);
        table.float("current_balance").notNullable().defaultTo(0);
        table.specificType("currency", "CHAR(3)").notNullable().defaultTo("INR");
        table.string("color", 32).notNullable();
        table.boolean("is_archived").notNullable().defaultTo(false);
        table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable("credit_accounts", table => {
        table.increments("id").unsigned().primary();
        table.integer("user_id").unsigned().notNullable();
        table.string("name", 50).notNullable();
        table.float("credit_limit").notNullable();
        table.float("opening_outstanding").notNullable().defaultTo(0);
        table.float("current_outstanding").notNullable().defaultTo(0);
        table.specificType("due_day", "TINYINT UNSIGNED").notNullable();
        table.specificType("currency", "CHAR(3)").notNullable().defaultTo("INR");
        table.string("color", 32).notNullable();
        table.boolean("is_archived").notNullable().defaultTo(false);
        table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable("categories", table => {
        table.increments("id").unsigned().primary();
        table.integer("user_id").unsigned().nullable();
        table.enu("type", ["income", "expense"], { useNative: true, enumName: "category_type" }).notNullable();
        table.string("name", 50).notNullable();
        table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable("transactions", table => {
        table.increments("id").unsigned().primary();
        table.enu("account_type", ["general", "credit"], { useNative: true, enumName: "account_type" }).notNullable();
        table.integer("account_id").unsigned().notNullable();
        table.enu("transaction_type", ["income", "expense"], { useNative: true, enumName: "transaction_type" }).notNullable();
        table.integer("category_id").unsigned().notNullable();
        table.float("amount").notNullable();
        table.string("description", 255).notNullable();
        table.integer("user_id").unsigned().notNullable();
        table.dateTime("transaction_datetime").notNullable();
    });

    for (const tableName of ["users", "general_accounts", "credit_accounts", "categories", "transactions"]) {
        await knex.raw(`ALTER TABLE ${tableName} ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    }
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists("transactions");
    await knex.schema.dropTableIfExists("categories");
    await knex.schema.dropTableIfExists("credit_accounts");
    await knex.schema.dropTableIfExists("general_accounts");
    await knex.schema.dropTableIfExists("users");
};
