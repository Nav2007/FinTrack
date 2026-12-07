exports.up = async knex => {
    for (const table of ['users','category_groups','categories','accounts','payees','transactions','transfers','idempotency_keys','audit_log']) {
        await knex.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
    }
};
exports.down = async knex => {
    for (const table of ['audit_log','idempotency_keys','transfers','transactions','payees','categories','category_groups','accounts','users']) {
        await knex.raw(`ALTER TABLE ${table} DISABLE ROW LEVEL SECURITY`);
    }
};
