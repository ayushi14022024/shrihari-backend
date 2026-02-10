/***************************
 * ROUTE CONTROLLER METHODS
 ***************************/



/**
 * All Admin Controller
 */
const adminAuthController = require('./adminController/auth');
const adminContactController = require('./adminController/contact');
const adminqueryController = require('./adminController/query');
const adminLibraryController = require('./adminController/library');
const adminClothesController = require('./adminController/clothes');
const adminJewellaryController = require('./adminController/jewellary');
const adminBannerController = require('./adminController/banner');
const adminCoinsController = require('./adminController/coins');
module.exports = {
    /**
     * All Admin Contollers
     */
    adminAuth: adminAuthController,
    contactInfo:adminContactController,
        queryInfo:adminqueryController,
  libraryInfo:adminLibraryController,
  clothesInfo:adminClothesController,
    jewellaryInfo:adminJewellaryController,
        bannerInfo:adminBannerController,
        coinsInfo:adminCoinsController
};
