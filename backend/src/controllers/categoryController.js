const categoryService = require("../services/categoryServices");

const createCategory = async (req, res, next) => {
    try {

        const { name, kind } = req.body;

        const category = await categoryService.createCategory(
            name,
            req.user.userId,
            kind
        );

        res.status(201).json({
            message: "Category created successfully.",
            category
        });

    } catch (err) {
        next(err);
    }
};

const getCategories = async (req, res, next) => {
    try {

        const categories = await categoryService.getCategories(
            req.user.userId
        );

        res.status(200).json({
            categories
        });

    } catch (err) {
        next(err);
    }
};

const archiveCategory = async (req,res,next) => {
    try { await categoryService.archiveCategory(req.validatedParams.id,req.user.userId); res.json({message:'Category archived.'}); }
    catch(err) { next(err); }
};

module.exports = {
    createCategory,
    getCategories
    ,archiveCategory
};
