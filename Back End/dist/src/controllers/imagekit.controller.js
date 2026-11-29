"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getImageKitAuth = void 0;
const imagekit_config_js_1 = __importDefault(require("../config/imagekit.config.js"));
const getImageKitAuth = (req, res, next) => {
    try {
        const authenticationParameters = imagekit_config_js_1.default.helper.getAuthenticationParameters();
        res.status(200).json({
            ...authenticationParameters,
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getImageKitAuth = getImageKitAuth;
