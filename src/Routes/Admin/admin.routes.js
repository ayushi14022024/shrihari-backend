const Router = require("express").Router();
/**
 * Controllers
 */
const adminAuthController = require("../../controller").adminAuth;
const adminContactController = require("../../controller").contactInfo;
const adminqueryController = require("../../controller").queryInfo;
const adminLibraryController = require("../../controller").libraryInfo;
const adminClothesController = require("../../controller").clothesInfo;
const adminJewellaryController = require("../../controller").jewellaryInfo;
const adminBannerController = require("../../controller").bannerInfo;
const adminCoinsController = require("../../controller").coinsInfo;
/**
 * multer
 */
const multerService = require('../../services/myMulter');
const fs = require('fs');
const path = require('path');
/**
 * Middlewares
 */
const adminAuthenticated = require("../../services/middleware/adminAuthenticate");
const adminValidationSchema = require("../../validation").adminSchema;

const adminAuthValidationSchema = require("../../validation").adminInfoSchema;
const contactValidationbyAdminSchema = require("../../validation").ContactSchema;
const validationMiddleware = require("../../utils/validationMiddleware");

module.exports = () => {
  /**
   * Login Route
   */
  Router.post("/login", validationMiddleware(adminValidationSchema.login, "body"), adminAuthController.login);
  Router.post('/admin/forgot/password', validationMiddleware(adminAuthValidationSchema.forgotPassword, 'body'), adminAuthController.forgotPassword);
  Router.post('/admin/reset/password', [validationMiddleware(adminAuthValidationSchema.resetPassword, 'body'),], adminAuthController.resetPassword);
  Router.post('/admin/verifyotp', adminAuthController.verifyOTP);

  /**
* Banner Route  ``````
*/
  Router.get("/admin/get-all-banner", adminBannerController.getallbanner);
  Router.get("/admin/get-banner/:_id", adminBannerController.getBanner);
  Router.post("/admin/add/banner", multerService.uploadFile(["banner"]).single('banner'), adminBannerController.add_admin_banner);
  Router.put('/admin/update/banner/:_id', multerService.uploadFile(["banner"]).single('banner'), adminBannerController.update_admin_banner);


  /**
* Contact Route
*/
  Router.get("/admin/get-all-contact", adminContactController.get_all_admin_contact);
  Router.post("/admin/add/contact", validationMiddleware(contactValidationbyAdminSchema.add_contact, "body"), adminContactController.add_admin_Contact);
  Router.get("/admin/getsinglecontact/:_id", adminContactController.get_admin_single_Contact);
  Router.put('/admin/update/contact/:_id', validationMiddleware(contactValidationbyAdminSchema.update_contact, "body"), adminContactController.update_admin_Contact);
  Router.delete("/admin/delete/contact/:_id", adminContactController.delete_contact_Account);

  /**
* query Route
*/
  Router.get("/admin/get-all-query", adminqueryController.get_all_admin_query);
  Router.post("/admin/add/query",adminqueryController.add_admin_query);
  Router.get("/admin/getsinglequery/:_id", adminqueryController.get_admin_single_query);
  Router.put('/admin/update/query/:_id', adminqueryController.update_admin_query);
  Router.delete("/admin/delete/query/:_id", adminqueryController.delete_query_Account);


  /**
* library Route
*/
  Router.get("/admin/get-all-library", adminLibraryController.get_all_admin_library);
  // multiple fields ke liye multer ka use
  Router.post(
    "/admin/add/library",
    multerService.uploadFile([
      { name: "images", maxCount: 50 },   // multiple images
      { name: "vedios", maxCount: 50 }    // multiple videos
    ]).fields([
      { name: "images", maxCount: 50 },
      { name: "vedios", maxCount: 50 }
    ]),
    adminLibraryController.add_admin_library
  );
  Router.get("/admin/getsinglelibrary/:_id", adminLibraryController.get_admin_single_library);
  Router.put('/admin/update/library/:_id',
    multerService.uploadFile([
      { name: "images", maxCount: 50 },   // multiple images
      { name: "vedios", maxCount: 50 }    // multiple videos
    ]).fields([
      { name: "images", maxCount: 50 },
      { name: "vedios", maxCount: 50 }
    ]),
    adminLibraryController.update_admin_library);
  Router.delete("/admin/delete/library/:_id", adminLibraryController.delete_library_Account);


  /**
* clothes Route
*/
  Router.get("/admin/get-all-clothes", adminClothesController.get_all_admin_clothes);
  Router.post("/admin/add/clothes", multerService.uploadMultipleFile().any(), adminClothesController.add_admin_clothes);
  Router.get("/admin/getsingleclothes/:_id", adminClothesController.get_admin_single_clothes);
  Router.put("/admin/update/clothes/:_id", multerService.uploadMultipleFile().any(), adminClothesController.update_admin_clothes);
  Router.delete("/admin/delete/clothes/:_id", adminClothesController.delete_clothes_Account);


  /**
* jewellary Route
*/
  Router.get("/admin/get-all-jewellary", adminJewellaryController.get_all_admin_jewellary);
  Router.post("/admin/add/jewellary",
    multerService.uploadFile([
      { name: "images", maxCount: 50 },   // multiple images
      { name: "vedios", maxCount: 50 }    // multiple videos
    ]).fields([
      { name: "images", maxCount: 50 },
      { name: "vedios", maxCount: 50 }
    ]),
    adminJewellaryController.add_admin_jewellary);
  Router.get("/admin/getsinglejewellary/:_id", adminJewellaryController.get_admin_single_jewellary);
  Router.put('/admin/update/jewellary/:_id',
    multerService.uploadFile([
      { name: "images", maxCount: 50 },   // multiple images
      { name: "vedios", maxCount: 50 }    // multiple videos
    ]).fields([
      { name: "images", maxCount: 50 },
      { name: "vedios", maxCount: 50 }
    ]),
    adminJewellaryController.update_admin_jewellary);
  Router.delete("/admin/delete/jewellary/:_id", adminJewellaryController.delete_jewellary_Account);

  /**
* Coins Route
*/
  Router.get("/admin/get-all-coins", adminCoinsController.get_all_admin_coins);
  Router.post("/admin/add/coins", multerService.uploadMultipleFile().any(), adminCoinsController.add_admin_coins);
  Router.get("/admin/getsinglecoins/:_id", adminCoinsController.get_admin_single_coins);
  Router.put('/admin/update/coins/:_id', multerService.uploadMultipleFile().any(), adminCoinsController.update_admin_coins);
  Router.delete("/admin/delete/coins/:_id", adminCoinsController.delete_coins_Account);



  /**
* Middlerware for Handling Request Authorization
*/
  Router.use("/", adminAuthenticated);
  // Router.get("/get-all-admin", adminAuthController.getAlladmin);
  Router.get("/get-admin", adminAuthController.getSingleAdmin);
  Router.put("/update-admin", validationMiddleware(adminValidationSchema.update_admin, "body"), adminAuthController.updateAdmin);
  Router.put("/changepassword-admin", validationMiddleware(adminValidationSchema.changepassword_admin, "body"), adminAuthController.changepasswordAdmin);


  /**************************
   * END OF AUTHORIZED ROUTES
   **************************/





  return Router;
};





