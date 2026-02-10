
'use strict';
const logger = require('../../../services/logger');
const log = new logger('admincoinsController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const coinsDbHandler = dbService.coins;

module.exports = {
  get_all_admin_coins: async (req, res) => {
    let responseData = {};
    try {
      let getcoinsList = await coinsDbHandler.getcoinsDetailsByQuery({}, { admin_password: 0 });
      responseData.msg = "Data fetched successfully.";
      responseData.data = getcoinsList;
      return responseHelper.success(res, responseData);
    } catch (error) {
      log.error('failed to fetch data with error::', error);
      responseData.msg = 'failed to fetch data';
      return responseHelper.error(res, responseData);
    }
  },
  // ✅ Add coins API
  add_admin_coins: async (req, res) => {
    try {
      let responseData = {};

      const { coins_details } = req.body;

      // Validation: coins_details required
      if (!coins_details) {
        responseData.msg = "coins_details is required.";
        return responseHelper.error(res, responseData);
      }

      // Parse if string
      let parsedDetails = coins_details;
      if (typeof coins_details === "string") {
        parsedDetails = JSON.parse(coins_details);
      }

      if (!Array.isArray(parsedDetails) || parsedDetails.length === 0) {
        responseData.msg = "At least one coins detail is required.";
        return responseHelper.error(res, responseData);
      }

      // ✅ Files handle karo (images, vedios)
      const images = req.files && req.files["images"]
        ? req.files["images"].map(file => file.path)
        : [];


      // ✅ Duplicate check (metal_type + religious)
      let seen = new Set();
      for (let coin of parsedDetails) {
        let key = `${coin.metal_type}_${coin.religious}`;
        if (seen.has(key)) {
          responseData.msg = `Duplicate entry found for Metal Type "${coin.metal_type}" and Religious "${coin.religious}".`;
          return responseHelper.error(res, responseData);
        }
        seen.add(key);
      }

      // ✅ Final coins_details bana do
      const finalcoinsDetails = parsedDetails.map((coin, index) => ({
        metal_type: coin.metal_type,
        religious: coin.religious,
         gold_purity: coin.gold_purity,
        images: images.length > 0 ? images : (coin.images || [])
      }));

      // ✅ New object
      const newcoins = {
        coins_details: finalcoinsDetails
      };

      // DB save
      const createdcoins = await coinsDbHandler.createcoins(newcoins);

      if (!createdcoins) {
        responseData.msg = "Failed to create coins.";
        return responseHelper.error(res, responseData);
      }

      log.info('coins created in the database collection', createdcoins);
      responseData.msg = "coins created successfully.";
      responseData.data = createdcoins;
      return responseHelper.success(res, responseData);

    } catch (error) {
      log.error('Failed to create coins with error:', error);
      let responseData = { msg: 'Failed to create coins.' };
      return responseHelper.error(res, responseData);
    }
  },
  get_admin_single_coins: async (req, res) => {
    try {
      let responseData = {};
      const _id = req.params._id;
      const coins = await coinsDbHandler.getcoinsDetailsById(_id);
      if (!coins) {
        responseData.msg = "No Such coins exists"
        return responseHelper.error(res, responseData);
      }
      responseData.msg = "Data Fetched Successfully.";
      responseData.data = coins;
      return responseHelper.success(res, responseData);
    } catch (error) {
      log.error('failed to fetch  coins data with error::', error);
      responseData.msg = 'failed to fetch coins data'
      return responseHelper.error(res, responseData);
    }
  },

update_admin_coins: async (req, res) => {
  try {
    const _id = req.params._id;
    let { coins_details } = req.body;

    // coins_details parse
    if (typeof coins_details === "string") {
      try {
        coins_details = JSON.parse(coins_details);
      } catch {
        coins_details = [];
      }
    }

    if (!Array.isArray(coins_details)) {
      coins_details = coins_details ? [coins_details] : [];
    }

    // Files multer.any() se aati hain
    const uploadedFiles = req.files || []; // array of all files

    // Final coins_details
    const finalcoinsDetails = coins_details.map((coin, idx) => {
      let images = Array.isArray(coin.images) ? coin.images.filter(x => typeof x === "string") : [];

      // ab files assign karo based on fieldname
      uploadedFiles.forEach(file => {
        const match = file.fieldname.match(/coins_details\[(\d+)\]\.(images)/);
        if (match) {
          const index = parseInt(match[1]);
          const type = match[2]; 
          if (index === idx && type === "images") {
            images.push(`${process.env.BASE_URL}/uploads/${file.filename}`);
          }
        }
      });

      return {
        metal_type: String(coin.metal_type || ""),
        gold_purity: String(coin.gold_purity || ""),
        religious: String(coin.religious || ""),
        images
      };
    });

    // ✅ Duplicate check (metal_type + religious unique hona chahiye)
    const seen = new Set();
    for (const coin of finalcoinsDetails) {
      const key = `${coin.metal_type.toLowerCase()}|${coin.religious.toLowerCase()}`;
      if (seen.has(key)) {
        return responseHelper.error(res, {
          msg: `Duplicate entry not allowed for Metal: ${coin.metal_type}, Religious: ${coin.religious}`
        });
      }
      seen.add(key);
    }

    const updatecoins = {
      coins_details: finalcoinsDetails,
    };

    const updatedcoins = await coinsDbHandler.updatecoinsDetailsById(
      _id,
      updatecoins
    );

    if (!updatedcoins) {
      return responseHelper.error(res, { msg: "coins not found" });
    }

    return responseHelper.success(res, {
      msg: "coins data updated successfully.",
      data: updatedcoins,
    });
  } catch (error) {
    console.error("Failed to update coins with error:", error);
    return responseHelper.error(res, { msg: "Failed to update coins." });
  }
}
,
  delete_coins_Account: async (req, res) => {
    let user = req.user;
    let id = req.params._id;
    log.info('Recieved request for Delete Account:', req.user);
    let responseData = {};
    try {
      let userData = await coinsDbHandler.getcoinsDetailsById(id);
      if (!userData) {
        responseData.msg = `account does not exist.`;
        return responseHelper.error(res, responseData);
      }

      let accountDeleted = await coinsDbHandler.deletecoinsById(id)
      if (!accountDeleted) {
        responseData.msg = `error while deleting the account.`;
        return responseHelper.error(res, responseData);
      }

      responseData.msg = `coins Deleted Sucessfully.`;
      return responseHelper.success(res, responseData);

    } catch (error) {
      log.error('failed to update with error::', error);
      responseData.msg = 'failed to update data';
      return responseHelper.error(res, responseData);
    }
  }
};