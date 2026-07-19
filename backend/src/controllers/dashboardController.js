const { dashboard } = require("../services/dashboardServices");

const getDashboard = async (req, res, next) => {
    try {
        const data = await dashboard(req.user.userId);
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getDashboard
};