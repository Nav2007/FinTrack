const profileService = require("../services/profileServices");

const getProfile = async (req, res, next) => {

    try {

        const profile = await profileService.getProfile(
            req.user.userId
        );

        res.status(200).json(profile);

    } catch (err) {
        next(err);
    }

};

const updateProfile = async (req, res, next) => {

    try {

        const {
            firstName,
            lastName,
            currency,
            profilePhoto
        } = req.body;

        await profileService.updateProfile(
            req.user.userId,
            firstName,
            lastName,
            currency,
            profilePhoto
        );

        res.status(200).json({
            message: "Profile updated successfully."
        });

    } catch (err) {
        next(err);
    }

};

const changePassword = async (req, res, next) => {

    try {

        const {
            currentPassword,
            newPassword
        } = req.body;

        await profileService.changePassword(
            req.user.userId,
            currentPassword,
            newPassword
        );

        res.status(200).json({
            message: "Password changed successfully."
        });

    } catch (err) {
        next(err);
    }

};

module.exports = {
    getProfile,
    updateProfile,
    changePassword
};