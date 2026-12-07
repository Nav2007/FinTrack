const validateQuery = (schema) => {
    return (req, res, next) => {

        const result = schema.safeParse(req.query);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.flatten().fieldErrors
            });
        }

        req.validatedQuery = result.data;

        next();
    };
};

module.exports = validateQuery;
