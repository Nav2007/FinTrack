const { getAnalytics } = require("../services/analyticsServices");

const analytics = async (req, res, next) => {
    try {
        const data = await getAnalytics(req.user.userId);
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    analytics
};